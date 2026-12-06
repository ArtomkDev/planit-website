export const ACCOUNT_REAUTH_MAX_AGE_MS = 5 * 60 * 1000;

export const DELETION_PROVIDER_ORDER = [
  "password",
  "google.com",
  "apple.com",
] as const;

export type DeletionProviderId = (typeof DELETION_PROVIDER_ORDER)[number];

export type DeletionVerification = {
  userId: string;
  providerId: DeletionProviderId;
  verifiedAt: number;
  appleAccessToken?: string;
  appleAuthorizationRevoked?: boolean;
};

export type DeletionErrorKey =
  | "invalidEmail"
  | "invalidCredentials"
  | "popupClosed"
  | "popupBlocked"
  | "unsupportedEnvironment"
  | "webStorageUnsupported"
  | "accountExistsWithDifferentCredential"
  | "credentialAlreadyInUse"
  | "requiresRecentLogin"
  | "userMismatch"
  | "appleTokenMissing"
  | "appleRevocationFailed"
  | "legacyDeletionPending"
  | "redirectIncomplete"
  | "permissionDenied"
  | "network"
  | "tooManyRequests"
  | "userDisabled"
  | "operationNotAllowed"
  | "unauthorizedDomain"
  | "service"
  | "unknown";

export type PendingDeletionRedirect = {
  mode: "sign-in" | "reauth";
  providerId: "google.com" | "apple.com";
  startedAt: number;
};

export const PENDING_DELETION_REDIRECT_KEY = "planit-delete-auth-redirect";
export const PENDING_DELETION_REDIRECT_TTL_MS = 10 * 60 * 1000;

export function getAppleOAuthLocale(locale: string): string {
  return locale === "uk" ? "uk_UA" : "en_US";
}

export function serializePendingDeletionRedirect(
  redirect: PendingDeletionRedirect,
): string {
  return JSON.stringify(redirect);
}

export function parsePendingDeletionRedirect(
  raw: string | null,
  now = Date.now(),
): PendingDeletionRedirect | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PendingDeletionRedirect> | null;
    if (
      !parsed ||
      (parsed.mode !== "sign-in" && parsed.mode !== "reauth") ||
      (parsed.providerId !== "google.com" && parsed.providerId !== "apple.com") ||
      typeof parsed.startedAt !== "number" ||
      !Number.isFinite(parsed.startedAt)
    ) {
      return null;
    }
    const age = now - parsed.startedAt;
    if (age < 0 || age > PENDING_DELETION_REDIRECT_TTL_MS) {
      return null;
    }
    return {
      mode: parsed.mode,
      providerId: parsed.providerId,
      startedAt: parsed.startedAt,
    };
  } catch {
    return null;
  }
}

export function shouldFallbackToRedirect(error: unknown): boolean {
  const code = readErrorCode(error);
  return (
    code === "auth/popup-blocked" ||
    code === "auth/operation-not-supported-in-this-environment"
  );
}

export type DeletionErrorInfo = {
  key: DeletionErrorKey;
  code?: string;
};

export type ServerAccountDeletionResult =
  | { status: "requested"; receiptId: string }
  | { status: "already_requested" };

const DELETION_RECEIPT_PATTERN =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

const FIREBASE_ERROR_CODE_PATTERN = /^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/i;

export function createDeletionFlowError(code: string, message: string): Error & { code: string } {
  const error = new Error(message) as Error & { code: string };
  error.code = code;
  return error;
}

export function isValidDeletionReceiptId(value: string): boolean {
  return DELETION_RECEIPT_PATTERN.test(value);
}

export function createDeletionReceiptId(
  randomUUID?: () => string,
  getRandomValues?: (bytes: Uint8Array) => Uint8Array,
): string {
  const uuidFn =
    randomUUID ??
    (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? () => crypto.randomUUID()
      : undefined);

  if (uuidFn) {
    const candidate = uuidFn().toLowerCase();
    if (isValidDeletionReceiptId(candidate)) {
      return candidate;
    }
  }

  const bytes = new Uint8Array(16);
  const fillRandom =
    getRandomValues ??
    (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function"
      ? (buffer: Uint8Array) => crypto.getRandomValues(buffer)
      : undefined);

  if (!fillRandom) {
    throw createDeletionFlowError(
      "account-deletion/random-unavailable",
      "Secure random generator is unavailable in this browser.",
    );
  }

  fillRandom(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function getLinkedDeletionProviders(
  providerData: ReadonlyArray<{ providerId?: string | null }>,
): DeletionProviderId[] {
  const linked = new Set<string>();
  for (const entry of providerData) {
    if (typeof entry.providerId === "string") {
      linked.add(entry.providerId);
    }
  }

  return DELETION_PROVIDER_ORDER.filter((providerId) => linked.has(providerId));
}

export function getRequiredVerificationProviders(
  linkedProviders: readonly DeletionProviderId[],
): DeletionProviderId[] {
  // When Sign in with Apple is linked, Apple verification is always required
  // so its OAuth access token can be revoked before deleting account data.
  if (linkedProviders.includes("apple.com")) {
    return ["apple.com"];
  }
  return [...linkedProviders];
}

export function isVerificationFresh(
  verification: DeletionVerification | null,
  userId: string | null,
  requiredProviders: readonly DeletionProviderId[],
  now = Date.now(),
): boolean {
  if (!verification || !userId || verification.userId !== userId) {
    return false;
  }

  if (!requiredProviders.includes(verification.providerId)) {
    return false;
  }

  const age = now - verification.verifiedAt;
  if (!Number.isFinite(age) || age < 0 || age > ACCOUNT_REAUTH_MAX_AGE_MS) {
    return false;
  }

  if (verification.providerId === "apple.com") {
    return Boolean(
      verification.appleAuthorizationRevoked || verification.appleAccessToken?.trim(),
    );
  }

  return true;
}

function readErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    const code = (error as { code: string }).code.trim();
    if (code && FIREBASE_ERROR_CODE_PATTERN.test(code)) {
      return code;
    }
  }
  return undefined;
}

export function mapAccountDeletionError(error: unknown): DeletionErrorInfo {
  const code = readErrorCode(error);

  switch (code) {
    case "auth/invalid-email":
      return { key: "invalidEmail", code };
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return { key: "invalidCredentials", code };
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return { key: "popupClosed", code };
    case "auth/popup-blocked":
      return { key: "popupBlocked", code };
    case "auth/operation-not-supported-in-this-environment":
      return { key: "unsupportedEnvironment", code };
    case "auth/web-storage-unsupported":
      return { key: "webStorageUnsupported", code };
    case "auth/account-exists-with-different-credential":
      return { key: "accountExistsWithDifferentCredential", code };
    case "auth/credential-already-in-use":
      return { key: "credentialAlreadyInUse", code };
    case "auth/requires-recent-login":
    case "account-deletion/verification-expired":
      return { key: "requiresRecentLogin", code };
    case "auth/user-mismatch":
      return { key: "userMismatch", code };
    case "account-deletion/missing-provider-token":
      return { key: "appleTokenMissing", code };
    case "account-deletion/apple-revocation-failed":
      return { key: "appleRevocationFailed", code };
    case "account-deletion/legacy-marker-exists":
      return { key: "legacyDeletionPending", code };
    case "permission-denied":
      return { key: "permissionDenied", code };
    case "auth/network-request-failed":
    case "unavailable":
      return { key: "network", code };
    case "auth/too-many-requests":
      return { key: "tooManyRequests", code };
    case "auth/user-disabled":
      return { key: "userDisabled", code };
    case "auth/operation-not-allowed":
      return { key: "operationNotAllowed", code };
    case "auth/unauthorized-domain":
      return { key: "unauthorizedDomain", code };
    case "auth/internal-error":
    case "auth/app-not-authorized":
    case "auth/invalid-api-key":
      return { key: "service", code };
    default:
      return { key: "unknown", code };
  }
}

export type ExistingTombstoneState = "none" | "server_managed" | "legacy";

export type ExecuteServerDeletionDeps = {
  userId: string;
  requiredProviders: readonly DeletionProviderId[];
  verification: DeletionVerification | null;
  now?: () => number;
  createReceiptId?: () => string;
  revokeAppleAccessToken: (accessToken: string) => Promise<void>;
  onAppleRevoked?: () => void;
  getExistingTombstoneState: (userId: string) => Promise<ExistingTombstoneState>;
  commitDeletionTombstone: (userId: string, receiptId: string) => Promise<void>;
  signOutCurrentUser: () => Promise<void>;
};

export async function executeServerAccountDeletion({
  userId,
  requiredProviders,
  verification,
  now = () => Date.now(),
  createReceiptId = () => createDeletionReceiptId(),
  revokeAppleAccessToken,
  onAppleRevoked,
  getExistingTombstoneState,
  commitDeletionTombstone,
  signOutCurrentUser,
}: ExecuteServerDeletionDeps): Promise<ServerAccountDeletionResult> {
  if (!isVerificationFresh(verification, userId, requiredProviders, now())) {
    throw createDeletionFlowError(
      "account-deletion/verification-expired",
      "Recent account verification has expired.",
    );
  }

  const confirmed = verification!;
  if (confirmed.providerId === "apple.com" && !confirmed.appleAuthorizationRevoked) {
    const token = confirmed.appleAccessToken?.trim();
    if (!token) {
      throw createDeletionFlowError(
        "account-deletion/missing-provider-token",
        "Apple did not return an access token.",
      );
    }

    try {
      await revokeAppleAccessToken(token);
    } catch {
      throw createDeletionFlowError(
        "account-deletion/apple-revocation-failed",
        "Apple authorization could not be revoked.",
      );
    }
    onAppleRevoked?.();
  }

  const existingState = await getExistingTombstoneState(userId);
  if (existingState === "server_managed") {
    await signOutCurrentUser().catch(() => undefined);
    return { status: "already_requested" };
  }
  if (existingState === "legacy") {
    throw createDeletionFlowError(
      "account-deletion/legacy-marker-exists",
      "An earlier incomplete deletion exists for this account.",
    );
  }

  const receiptId = createReceiptId();
  if (!isValidDeletionReceiptId(receiptId)) {
    throw createDeletionFlowError(
      "account-deletion/invalid-receipt-id",
      "Generated deletion receipt ID is invalid.",
    );
  }

  try {
    await commitDeletionTombstone(userId, receiptId);
  } catch (error) {
    const concurrentState = await getExistingTombstoneState(userId).catch(
      () => "none" as ExistingTombstoneState,
    );
    if (concurrentState === "server_managed") {
      await signOutCurrentUser().catch(() => undefined);
      return { status: "already_requested" };
    }
    if (concurrentState === "legacy") {
      throw createDeletionFlowError(
        "account-deletion/legacy-marker-exists",
        "An earlier incomplete deletion exists for this account.",
      );
    }
    throw error;
  }

  await signOutCurrentUser().catch(() => undefined);
  return { status: "requested", receiptId };
}
