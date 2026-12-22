// Keep the SDK out of the legal reader until a visitor interacts with the form.
export const appleWebEnabled = process.env.NEXT_PUBLIC_FIREBASE_APPLE_WEB_ENABLED === "true";
export const verificationWindow = 5 * 60_000;
export type SocialProvider = "google.com" | "apple.com";
export type DeletionAccount = {
  uid: string;
  label: string;
  needsApple: boolean;
  expiresAt: number;
};

export type DeletionResult =
  | { status: "accepted" | "existing" }
  | { status: "uncertain"; receipt: string };

export const receiptPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export function errorCode(error: unknown) {
  return error && typeof error === "object" && "code" in error ? error.code : null;
}

export function deletionError(error: unknown) {
  switch (errorCode(error)) {
    case "auth/invalid-email": return "email";
    case "auth/user-not-found":
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
    case "auth/wrong-password": return "credentials";
    case "auth/user-mismatch":
    case "auth/account-exists-with-different-credential":
    case "auth/credential-already-in-use": return "differentAccount";
    case "auth/popup-blocked":
    case "auth/operation-not-supported-in-this-environment":
    case "auth/web-storage-unsupported": return "browser";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
    case "deletion/redirect": return "cancelled";
    case "auth/user-token-expired":
    case "auth/invalid-user-token":
    case "auth/requires-recent-login":
    case "unauthenticated":
    case "permission-denied":
    case "deletion/expired": return "expired";
    case "deletion/no-account": return "noAccount";
    case "deletion/apple": return "apple";
    case "deletion/legacy": return "legacy";
    case "auth/too-many-requests": return "wait";
    case "auth/network-request-failed":
    case "unavailable":
    case "deadline-exceeded": return "network";
    default: return "service";
  }
}

// Only the random receipt and the short-lived OAuth return marker survive navigation.
const keys = { redirect: "planit-delete-redirect", receipt: "planit-delete-receipt" };
export function remember(key: keyof typeof keys, value: string | null) {
  try {
    if (value) sessionStorage.setItem(keys[key], value);
    else sessionStorage.removeItem(keys[key]);
    return true;
  } catch {
    return false;
  }
}

export function pendingDeletion() {
  try {
    const receipt = sessionStorage.getItem(keys.receipt);
    if (receipt && receiptPattern.test(receipt)) return { receipt };
    const started = Number(sessionStorage.getItem(keys.redirect));
    const age = Date.now() - started;
    if (started && age >= 0 && age < 10 * 60_000) return { redirect: true };
  } catch {
    // Storage is optional for password and popup sign-in.
  }
  return null;
}
