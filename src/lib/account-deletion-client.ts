import {
  EmailAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  deleteUser,
  getAdditionalUserInfo,
  getRedirectResult,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reauthenticateWithRedirect,
  revokeAccessToken,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
  type UserCredential,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { app, auth } from "./firebase";
import {
  PENDING_DELETION_REDIRECT_KEY,
  createDeletionFlowError,
  executeServerAccountDeletion,
  getAppleOAuthLocale,
  getLinkedDeletionProviders,
  getRequiredVerificationProviders,
  parsePendingDeletionRedirect,
  serializePendingDeletionRedirect,
  shouldFallbackToRedirect,
  type DeletionProviderId,
  type DeletionVerification,
  type ExistingTombstoneState,
  type PendingDeletionRedirect,
  type ServerAccountDeletionResult,
} from "./account-deletion";

let firestoreInstance: Firestore | null = null;
let redirectResolutionPromise: Promise<PendingDeletionRedirectResolution> | null =
  null;
let pendingRedirectClaimed = false;

type PendingDeletionRedirectResolution =
  | { status: "none" }
  | { status: "incomplete" }
  | { status: "no_existing_account" }
  | { status: "signed_in"; user: User; verification: DeletionVerification }
  | { status: "error"; error: unknown };

function getDeletionFirestore(): Firestore {
  if (!firestoreInstance) {
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}

export function createSocialProviderForDeletion(
  providerId: "google.com" | "apple.com",
  locale: string,
): GoogleAuthProvider | OAuthProvider {
  if (providerId === "google.com") {
    return new GoogleAuthProvider();
  }

  const provider = new OAuthProvider("apple.com");
  provider.addScope("email");
  provider.addScope("name");
  provider.setCustomParameters({ locale: getAppleOAuthLocale(locale) });
  return provider;
}

function savePendingRedirect(redirect: PendingDeletionRedirect): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      PENDING_DELETION_REDIRECT_KEY,
      serializePendingDeletionRedirect(redirect),
    );
  } catch {
    // Redirect still works even if sessionStorage is restricted.
  }
}

function readPendingRedirect(): PendingDeletionRedirect | null {
  if (typeof window === "undefined") return null;
  try {
    return parsePendingDeletionRedirect(
      window.sessionStorage.getItem(PENDING_DELETION_REDIRECT_KEY),
    );
  } catch {
    return null;
  }
}

function clearPendingRedirect(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_DELETION_REDIRECT_KEY);
  } catch {
    // Ignore storage access restrictions.
  }
}

export function hasPendingDeletionRedirect(): boolean {
  return !pendingRedirectClaimed && readPendingRedirect() !== null;
}

export type SignInForDeletionResult =
  | { status: "signed_in"; user: User; verification: DeletionVerification }
  | { status: "no_existing_account" }
  | { status: "redirecting" };

export type ReauthForDeletionResult =
  | { status: "verified"; verification: DeletionVerification }
  | { status: "redirecting" };

export type PendingDeletionRedirectOutcome =
  | { status: "none" }
  | { status: "incomplete" }
  | { status: "no_existing_account" }
  | { status: "signed_in"; user: User; verification: DeletionVerification };

async function finalizeSocialCredential(
  result: UserCredential,
  providerId: "google.com" | "apple.com",
  mode: "sign-in" | "reauth",
): Promise<Exclude<SignInForDeletionResult, { status: "redirecting" }>> {
  const additionalInfo = getAdditionalUserInfo(result);
  const appleAccessToken =
    providerId === "apple.com"
      ? OAuthProvider.credentialFromResult(result)?.accessToken
      : undefined;

  // Prevent accidentally creating a brand-new PlanIt account when a visitor
  // picks a Google/Apple account that was never registered with PlanIt.
  if (mode === "sign-in" && additionalInfo?.isNewUser) {
    try {
      if (appleAccessToken) {
        await revokeAccessToken(auth, appleAccessToken).catch(() => undefined);
      }
      await deleteUser(result.user);
    } finally {
      await signOut(auth).catch(() => undefined);
    }
    return { status: "no_existing_account" };
  }

  if (providerId === "apple.com" && !appleAccessToken) {
    throw createDeletionFlowError(
      "account-deletion/missing-provider-token",
      "Apple did not return an access token.",
    );
  }

  return {
    status: "signed_in",
    user: result.user,
    verification: {
      userId: result.user.uid,
      providerId,
      verifiedAt: Date.now(),
      ...(appleAccessToken ? { appleAccessToken } : {}),
    },
  };
}

export async function signInWithPasswordForDeletion(
  email: string,
  password: string,
): Promise<SignInForDeletionResult> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return {
    status: "signed_in",
    user: credential.user,
    verification: {
      userId: credential.user.uid,
      providerId: "password",
      verifiedAt: Date.now(),
    },
  };
}

export async function signInWithSocialForDeletion(
  providerId: "google.com" | "apple.com",
  locale: string,
): Promise<SignInForDeletionResult> {
  auth.languageCode = locale === "uk" ? "uk" : "en";
  const provider = createSocialProviderForDeletion(providerId, locale);

  try {
    const result = await signInWithPopup(auth, provider);
    return await finalizeSocialCredential(result, providerId, "sign-in");
  } catch (error) {
    if (shouldFallbackToRedirect(error)) {
      savePendingRedirect({
        mode: "sign-in",
        providerId,
        startedAt: Date.now(),
      });
      try {
        await signInWithRedirect(auth, provider);
      } catch (redirectError) {
        clearPendingRedirect();
        throw redirectError;
      }
      return { status: "redirecting" };
    }
    throw error;
  }
}

export async function reauthenticateUserForDeletion(
  user: User,
  providerId: DeletionProviderId,
  locale: string,
  password = "",
): Promise<ReauthForDeletionResult> {
  auth.languageCode = locale === "uk" ? "uk" : "en";

  if (providerId === "password") {
    if (!user.email) {
      throw createDeletionFlowError(
        "auth/invalid-email",
        "Account email is unavailable.",
      );
    }
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
    return {
      status: "verified",
      verification: {
        userId: user.uid,
        providerId: "password",
        verifiedAt: Date.now(),
      },
    };
  }

  const provider = createSocialProviderForDeletion(providerId, locale);

  try {
    const result = await reauthenticateWithPopup(user, provider);
    const finalized = await finalizeSocialCredential(result, providerId, "reauth");
    if (finalized.status === "signed_in") {
      return {
        status: "verified",
        verification: finalized.verification,
      };
    }
    throw createDeletionFlowError(
      "account-deletion/verification-expired",
      "Could not verify account.",
    );
  } catch (error) {
    if (shouldFallbackToRedirect(error)) {
      savePendingRedirect({
        mode: "reauth",
        providerId,
        startedAt: Date.now(),
      });
      try {
        await reauthenticateWithRedirect(user, provider);
      } catch (redirectError) {
        clearPendingRedirect();
        throw redirectError;
      }
      return { status: "redirecting" };
    }
    throw error;
  }
}

function resolvePendingDeletionRedirectOnce(): Promise<PendingDeletionRedirectResolution> {
  if (redirectResolutionPromise) {
    return redirectResolutionPromise;
  }

  const pending = readPendingRedirect();
  redirectResolutionPromise = (async (): Promise<PendingDeletionRedirectResolution> => {
    try {
      const result = await getRedirectResult(auth);
      clearPendingRedirect();
      if (!result) {
        return pending ? { status: "incomplete" } : { status: "none" };
      }

      const resolvedProviderId =
        result.providerId === "apple.com" || result.providerId === "google.com"
          ? result.providerId
          : pending?.providerId;

      if (!resolvedProviderId) {
        return { status: "none" };
      }

      const mode: "sign-in" | "reauth" =
        result.operationType === "reauthenticate"
          ? "reauth"
          : result.operationType === "signIn"
            ? "sign-in"
            : pending?.mode ?? "sign-in";

      return await finalizeSocialCredential(result, resolvedProviderId, mode);
    } catch (error) {
      clearPendingRedirect();
      return { status: "error", error };
    }
  })();

  return redirectResolutionPromise;
}

export async function consumePendingDeletionRedirect(
  isStillActive: () => boolean = () => true,
): Promise<PendingDeletionRedirectOutcome> {
  if (pendingRedirectClaimed) {
    return { status: "none" };
  }
  const resolution = await resolvePendingDeletionRedirectOnce();
  if (!isStillActive() || pendingRedirectClaimed) {
    return { status: "none" };
  }
  pendingRedirectClaimed = true;
  if (resolution.status === "error") {
    throw resolution.error;
  }
  return resolution;
}

export async function sendDeletionPasswordReset(
  email: string,
  locale: string,
): Promise<void> {
  auth.languageCode = locale === "uk" ? "uk" : "en";
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutDeletionSession(): Promise<void> {
  clearPendingRedirect();
  await signOut(auth);
}

export async function submitWebsiteAccountDeletion(
  user: User,
  verification: DeletionVerification | null,
  onAppleRevoked?: () => void,
): Promise<ServerAccountDeletionResult> {
  const db = getDeletionFirestore();
  const linkedProviders = getLinkedDeletionProviders(user.providerData);
  const requiredProviders = getRequiredVerificationProviders(linkedProviders);

  return executeServerAccountDeletion({
    userId: user.uid,
    requiredProviders,
    verification,
    revokeAppleAccessToken: (token) => revokeAccessToken(auth, token),
    onAppleRevoked,
    getExistingTombstoneState: async (uid): Promise<ExistingTombstoneState> => {
      const snapshot = await getDocFromServer(doc(db, "deleted_accounts", uid));
      if (!snapshot.exists()) return "none";
      return snapshot.data()?.serverManaged === true ? "server_managed" : "legacy";
    },
    commitDeletionTombstone: async (uid, receiptId) => {
      const batch = writeBatch(db);
      batch.set(doc(db, "deleted_accounts", uid), {
        requestedAt: serverTimestamp(),
        serverManaged: true,
        receiptId,
      });
      batch.set(doc(db, "account_deletion_receipts", receiptId), {
        accepted: true,
      });
      await batch.commit();
    },
    signOutCurrentUser: () => signOut(auth),
  });
}
