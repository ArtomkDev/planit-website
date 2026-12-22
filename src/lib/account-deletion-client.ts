import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider, OAuthProvider, browserPopupRedirectResolver, deleteUser,
  getAdditionalUserInfo, getRedirectResult, inMemoryPersistence, initializeAuth,
  reauthenticateWithPopup, revokeAccessToken, signInWithEmailAndPassword,
  signInWithPopup, signInWithRedirect, signOut, type User, type UserCredential,
} from "firebase/auth";
import { app } from "./firebase-app";
import {
  appleWebEnabled, errorCode, receiptPattern, remember, verificationWindow,
  type DeletionAccount, type DeletionResult, type SocialProvider,
} from "./account-deletion";

// Use the registered OAuth callback for PlanIt, independently of the normal
// action-email handler. No signed-in account is restored from another tab.
const deletionApp = initializeApp({
  ...app.options,
  authDomain: app.options.projectId === "planit-hub" ? "app.planitflow.com" : app.options.authDomain,
}, "website-deletion");
const auth = initializeAuth(deletionApp, {
  persistence: inMemoryPersistence,
});

function failure(code: string) {
  return Object.assign(new Error(code), { code });
}

export async function resetPassword(email: string, locale: string) {
  const url = `https://europe-west1-${deletionApp.options.projectId}.cloudfunctions.net/sendPasswordResetEmail`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), locale }),
    credentials: "omit",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => { throw failure("unavailable"); });
  if (response.status === 429) throw failure("auth/too-many-requests");
  if (response.status === 400) throw failure("auth/invalid-email");
  if (!response.ok) throw failure("deletion/reset");
}

function socialProvider(id: SocialProvider, locale: string) {
  auth.languageCode = locale;
  if (id === "google.com") {
    return new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" });
  }
  if (!appleWebEnabled) throw failure("deletion/apple");
  const apple = new OAuthProvider("apple.com");
  apple.addScope("email");
  apple.addScope("name");
  return apple.setCustomParameters({ locale: locale === "uk" ? "uk_UA" : "en_US" });
}

function linked(user: User, provider: string) {
  return user.providerData.some(item => item.providerId === provider);
}

function identity(user: User) {
  return user.email || user.displayName || user.uid;
}

function requireCurrent(user: User) {
  if (auth.currentUser !== user) throw failure("deletion/expired");
}

async function verifiedAt(user: User, provider: string) {
  requireCurrent(user);
  const result = await user.getIdTokenResult();
  const time = Date.parse(result.authTime);
  const age = Date.now() - time;
  if (!Number.isFinite(age) || age < -30_000 || age >= verificationWindow ||
      result.signInProvider !== provider || !linked(user, provider)) {
    throw failure("deletion/expired");
  }
  return time;
}

async function finishLogin(result: UserCredential, provider: string): Promise<DeletionSession> {
  const { user } = result;
  const apple = provider === "apple.com" ? OAuthProvider.credentialFromResult(result)?.accessToken : undefined;
  try {
    requireCurrent(user);
    // Firebase federated sign-in can provision an empty identity on first use.
    // Roll back only that new identity. Never submit it to the cleanup worker.
    if (result.operationType === "signIn" && provider !== "password" && getAdditionalUserInfo(result)?.isNewUser === true) {
      if (apple) await revokeAccessToken(auth, apple).catch(() => undefined);
      await deleteUser(user);
      throw failure("deletion/no-account");
    }
    if (provider === "apple.com" && !apple) throw failure("deletion/apple");
    const time = await verifiedAt(user, provider);
    const account: DeletionAccount = {
      uid: user.uid,
      label: identity(user),
      needsApple: linked(user, "apple.com") && !apple,
      expiresAt: time + verificationWindow,
    };
    let token = apple;
    let revoked = false;

    async function check() {
      requireCurrent(user);
      if (account.uid !== user.uid || identity(user) !== account.label ||
          await verifiedAt(user, provider) !== time || Date.now() >= account.expiresAt) {
        throw failure("deletion/expired");
      }
      if (linked(user, "apple.com") && !token && !revoked) throw failure("deletion/apple");
    }

    return {
      account,
      async close() {
        token = undefined;
        if (auth.currentUser === user) await signOut(auth);
      },
      async verifyApple(locale: string): Promise<DeletionSession> {
        requireCurrent(user);
        const credential = await reauthenticateWithPopup(user, socialProvider("apple.com", locale), browserPopupRedirectResolver);
        if (credential.user.uid !== account.uid) throw failure("auth/user-mismatch");
        return finishLogin(credential, "apple.com");
      },
      async submit(acknowledged: boolean): Promise<DeletionResult> {
        if (!acknowledged || account.needsApple) throw failure("deletion/confirmation");
        await check();
        const { doc, getDoc, getFirestore, serverTimestamp, writeBatch } = await import("firebase/firestore/lite");
        const db = getFirestore(deletionApp);
        const marker = doc(db, "deleted_accounts", user.uid);
        async function alreadyRequested() {
          const snapshot = await getDoc(marker);
          if (!snapshot.exists()) return false;
          if (snapshot.data().serverManaged !== true) throw failure("deletion/legacy");
          return true;
        }
        if (await alreadyRequested()) return { status: "existing" };
        await user.reload();
        await check();
        const receipt = crypto.randomUUID();
        if (token) {
          try {
            await revokeAccessToken(auth, token);
          } catch {
            throw failure("deletion/apple");
          }
          revoked = true;
          token = undefined;
        }
        await check();
        // Firestore Lite fails offline instead of queueing an irreversible write.
        const batch = writeBatch(db);
        batch.set(marker, { requestedAt: serverTimestamp(), serverManaged: true, receiptId: receipt });
        batch.set(doc(db, "account_deletion_receipts", receipt), { accepted: true });
        remember("receipt", receipt);
        try {
          await batch.commit();
        } catch (error) {
          if (await receiptAccepted(receipt).catch(() => false)) return { status: "accepted" };
          if (await alreadyRequested().catch(() => false)) return { status: "existing" };
          if (["permission-denied", "unauthenticated", "invalid-argument"].includes(String(errorCode(error)))) {
            remember("receipt", null);
            throw error;
          }
          return { status: "uncertain", receipt };
        }
        return { status: "accepted" };
      },
    };
  } catch (error) {
    if (auth.currentUser === user) await signOut(auth).catch(() => undefined);
    throw error;
  }
}

export interface DeletionSession {
  account: DeletionAccount;
  close(): Promise<void>;
  verifyApple(locale: string): Promise<DeletionSession>;
  submit(acknowledged: boolean): Promise<DeletionResult>;
}

export async function receiptAccepted(receipt: string) {
  if (!receiptPattern.test(receipt)) throw failure("deletion/receipt");
  const { doc, getDoc, getFirestore } = await import("firebase/firestore/lite");
  const snapshot = await getDoc(doc(getFirestore(deletionApp), "account_deletion_receipts", receipt));
  return snapshot.data()?.accepted === true;
}

export async function passwordLogin(email: string, password: string) {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return finishLogin(result, "password");
}

export async function socialLogin(id: SocialProvider, locale: string) {
  const provider = socialProvider(id, locale);
  let result: UserCredential;
  try {
    result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
  } catch (error) {
    if (errorCode(error) !== "auth/popup-blocked" || !remember("redirect", String(Date.now()))) throw error;
    try {
      return await signInWithRedirect(auth, provider, browserPopupRedirectResolver);
    } catch (redirectError) {
      remember("redirect", null);
      throw redirectError;
    }
  }
  return finishLogin(result, id);
}

export async function resumeLogin() {
  try {
    const result = await getRedirectResult(auth, browserPopupRedirectResolver);
    if (!result || (result.providerId !== "apple.com" && result.providerId !== "google.com")) {
      throw failure("deletion/redirect");
    }
    return await finishLogin(result, result.providerId);
  } finally {
    remember("redirect", null);
  }
}
