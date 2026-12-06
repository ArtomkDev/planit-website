"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  At,
  CheckCircle,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Info,
  LockKey,
  ShieldCheck,
  SignOut,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { auth } from "@/lib/firebase";
import { AccentRule } from "@/components/ui/AccentRule";
import { AppleBrandLogo, GoogleBrandLogo } from "@/components/ui/BrandIcons";
import {
  ACCOUNT_REAUTH_MAX_AGE_MS,
  getLinkedDeletionProviders,
  getRequiredVerificationProviders,
  isVerificationFresh,
  mapAccountDeletionError,
  type DeletionProviderId,
  type DeletionVerification,
} from "@/lib/account-deletion";
import {
  consumePendingDeletionRedirect,
  hasPendingDeletionRedirect,
  reauthenticateUserForDeletion,
  sendDeletionPasswordReset,
  signInWithPasswordForDeletion,
  signInWithSocialForDeletion,
  signOutDeletionSession,
  submitWebsiteAccountDeletion,
} from "@/lib/account-deletion-client";
import styles from "./AccountDeletionPanel.module.css";

type BusyAction =
  | null
  | "redirect"
  | "email"
  | "google.com"
  | "apple.com"
  | "reauth-password"
  | "reauth-google.com"
  | "reauth-apple.com"
  | "reset-password"
  | "delete"
  | "sign-out";

type CompletionState = {
  status: "requested" | "already_requested";
  email: string | null;
};

interface AccountDeletionPanelProps {
  locale: string;
}

export function AccountDeletionPanel({ locale }: AccountDeletionPanelProps) {
  const t = useTranslations("AccountDeletion");
  const suppressAuthSyncRef = useRef(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [verification, setVerification] = useState<DeletionVerification | null>(
    null,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [reauthPassword, setReauthPassword] = useState("");
  const [showReauthPassword, setShowReauthPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [completed, setCompleted] = useState<CompletionState | null>(null);
  const [clockTick, setClockTick] = useState(0);

  useEffect(() => {
    let active = true;
    const hadPending = hasPendingDeletionRedirect();
    if (hadPending) {
      suppressAuthSyncRef.current = true;
    }

    async function completeRedirect() {
      if (hadPending && active) {
        setBusyAction("redirect");
      }
      let handledSignIn = false;
      try {
        const outcome = await consumePendingDeletionRedirect(() => active);
        if (!active) return;
        if (outcome.status === "no_existing_account") {
          handledSignIn = true;
          setCurrentUser(null);
          setVerification(null);
          setNoticeMessage(t("errors.noExistingAccount"));
        } else if (outcome.status === "incomplete") {
          setNoticeMessage(t("errors.redirectIncomplete"));
        } else if (outcome.status === "signed_in") {
          handledSignIn = true;
          setCurrentUser(outcome.user);
          setVerification(outcome.verification);
          setClockTick(outcome.verification.verifiedAt);
          setAcknowledged(false);
          setErrorMessage(null);
          setNoticeMessage(null);
        }
      } catch (error) {
        if (!active) return;
        const mapped = mapAccountDeletionError(error);
        setErrorMessage(
          mapped.key === "unknown"
            ? mapped.code
              ? t("errors.unknownWithCode", { code: mapped.code })
              : t("errors.unknown")
            : t(`errors.${mapped.key}`),
        );
      } finally {
        suppressAuthSyncRef.current = false;
        if (active) {
          if (!handledSignIn) {
            setCurrentUser(auth.currentUser);
          }
          if (hadPending) {
            setBusyAction((current) => (current === "redirect" ? null : current));
          }
        }
      }
    }

    void completeRedirect();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (suppressAuthSyncRef.current) return;
      setCurrentUser((previous) => {
        if (previous?.uid !== user?.uid) {
          setVerification((existing) =>
            existing && user && existing.userId === user.uid ? existing : null,
          );
          setAcknowledged(false);
          setReauthPassword("");
        }
        return user;
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [t]);

  useEffect(() => {
    if (!verification) return;
    const remainingMs =
      ACCOUNT_REAUTH_MAX_AGE_MS - (Date.now() - verification.verifiedAt);
    const delay = Math.max(0, remainingMs + 50);
    const timer = window.setTimeout(() => {
      setClockTick(Date.now());
      setVerification(null);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [verification]);

  const linkedProviders = useMemo(
    () => (currentUser ? getLinkedDeletionProviders(currentUser.providerData) : []),
    [currentUser],
  );

  const requiredProviders = useMemo(
    () => getRequiredVerificationProviders(linkedProviders),
    [linkedProviders],
  );

  const verificationReady = useMemo(
    () =>
      isVerificationFresh(
        verification,
        currentUser?.uid ?? null,
        requiredProviders,
        Math.max(clockTick, verification?.verifiedAt ?? 0),
      ),
    [clockTick, currentUser?.uid, requiredProviders, verification],
  );

  const appleLinked = linkedProviders.includes("apple.com");
  const busy = busyAction !== null;

  function formatError(error: unknown): string {
    const mapped = mapAccountDeletionError(error);
    if (mapped.key === "unknown") {
      return mapped.code
        ? t("errors.unknownWithCode", { code: mapped.code })
        : t("errors.unknown");
    }
    return t(`errors.${mapped.key}`);
  }

  async function handleEmailSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage(t("errors.missingEmailOrPassword"));
      return;
    }

    setBusyAction("email");
    setErrorMessage(null);
    setNoticeMessage(null);
    suppressAuthSyncRef.current = true;

    try {
      const result = await signInWithPasswordForDeletion(trimmedEmail, password);
      if (result.status === "signed_in") {
        setCurrentUser(result.user);
        setVerification(result.verification);
        setClockTick(result.verification.verifiedAt);
        setPassword("");
        setAcknowledged(false);
      }
    } catch (error) {
      setErrorMessage(formatError(error));
    } finally {
      suppressAuthSyncRef.current = false;
      setBusyAction(null);
    }
  }

  async function handleSocialSignIn(providerId: "google.com" | "apple.com") {
    if (busy) return;

    setBusyAction(providerId);
    setErrorMessage(null);
    setNoticeMessage(null);
    suppressAuthSyncRef.current = true;

    let redirecting = false;
    try {
      const result = await signInWithSocialForDeletion(providerId, locale);
      if (result.status === "redirecting") {
        redirecting = true;
        return;
      }
      if (result.status === "no_existing_account") {
        setCurrentUser(null);
        setVerification(null);
        setNoticeMessage(t("errors.noExistingAccount"));
      } else {
        setCurrentUser(result.user);
        setVerification(result.verification);
        setClockTick(result.verification.verifiedAt);
        setAcknowledged(false);
      }
    } catch (error) {
      setErrorMessage(formatError(error));
    } finally {
      if (!redirecting) {
        suppressAuthSyncRef.current = false;
        setBusyAction(null);
      }
    }
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage(t("errors.missingResetEmail"));
      return;
    }

    setBusyAction("reset-password");
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      await sendDeletionPasswordReset(trimmedEmail, locale);
      setNoticeMessage(t("resetPassword.sent", { email: trimmedEmail }));
      setResetMode(false);
    } catch (error) {
      setErrorMessage(formatError(error));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleReauthenticate(
    providerId: DeletionProviderId,
    event?: FormEvent<HTMLFormElement>,
  ) {
    event?.preventDefault();
    if (busy || !currentUser) return;

    if (providerId === "password" && !reauthPassword) {
      setErrorMessage(t("errors.missingPassword"));
      return;
    }

    setBusyAction(`reauth-${providerId}`);
    setErrorMessage(null);
    setNoticeMessage(null);

    let redirecting = false;
    try {
      const result = await reauthenticateUserForDeletion(
        currentUser,
        providerId,
        locale,
        reauthPassword,
      );
      if (result.status === "redirecting") {
        redirecting = true;
        return;
      }
      setVerification(result.verification);
      setClockTick(result.verification.verifiedAt);
      setReauthPassword("");
    } catch (error) {
      setErrorMessage(formatError(error));
    } finally {
      if (!redirecting) {
        setBusyAction(null);
      }
    }
  }

  async function handleSignOut() {
    if (busy) return;
    setBusyAction("sign-out");
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      await signOutDeletionSession();
      setCurrentUser(null);
      setVerification(null);
      setAcknowledged(false);
      setReauthPassword("");
    } catch (error) {
      setErrorMessage(formatError(error));
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConfirmDeletion() {
    if (busy || !currentUser) return;
    if (!acknowledged) {
      setErrorMessage(t("errors.confirmationRequired"));
      return;
    }

    setBusyAction("delete");
    setErrorMessage(null);
    setNoticeMessage(null);
    suppressAuthSyncRef.current = true;

    const accountEmail = currentUser.email ?? null;
    try {
      const result = await submitWebsiteAccountDeletion(
        currentUser,
        verification,
        () => {
          setVerification((previous) =>
            previous ? { ...previous, appleAuthorizationRevoked: true } : previous,
          );
        },
      );
      setCurrentUser(null);
      setVerification(null);
      setAcknowledged(false);
      setCompleted({
        status: result.status,
        email: accountEmail,
      });
    } catch (error) {
      const mapped = mapAccountDeletionError(error);
      if (
        mapped.key === "requiresRecentLogin" ||
        mapped.key === "appleRevocationFailed" ||
        mapped.key === "appleTokenMissing"
      ) {
        setVerification(null);
      }
      setErrorMessage(formatError(error));
    } finally {
      suppressAuthSyncRef.current = false;
      setBusyAction(null);
    }
  }

  const accountLabel =
    currentUser?.email ||
    (appleLinked ? t("providers.appleAccount") : t("providers.signedInAccount"));

  return (
    <section
      id="delete-account-online"
      className={styles.panel}
      aria-labelledby="delete-account-tool-heading"
    >
      {completed ? (
        <div className={styles.successState} role="status" aria-live="polite">
          <div className={styles.successBadge} aria-hidden="true">
            <CheckCircle weight="bold" />
          </div>
          <div className={styles.eyebrow}>
            <AccentRule />
            <span>{t("completed.eyebrow")}</span>
          </div>
          <h2 id="delete-account-tool-heading" className={styles.title}>
            {completed.status === "already_requested"
              ? t("completed.alreadyTitle")
              : t("completed.title")}
          </h2>
          <p className={styles.description}>
            {completed.email
              ? t("completed.descriptionWithEmail", { email: completed.email })
              : t("completed.description")}
          </p>
          <p className={styles.description}>{t("completed.localReminder")}</p>
          <div className={styles.actions}>
            <Link href={`/${locale}`} className={styles.primaryAction}>
              <span>{t("completed.backHome")}</span>
              <ArrowRight aria-hidden="true" weight="bold" />
            </Link>
            <a href="#local-data" className={styles.secondaryAction}>
              <span>{t("completed.localDataLink")}</span>
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.header}>
            <div className={styles.eyebrow}>
              <AccentRule />
              <span>{t("eyebrow")}</span>
            </div>
            <h2 id="delete-account-tool-heading" className={styles.title}>
              {t("title")}
            </h2>
            <p className={styles.description}>{t("description")}</p>
          </div>

          <ol className={styles.steps} aria-label={t("stepsLabel")}>
            <li
              className={styles.stepItem}
              data-active={!currentUser}
              data-done={Boolean(currentUser)}
              aria-current={!currentUser ? "step" : undefined}
            >
              <span className={styles.stepNumber} aria-hidden="true">
                1
              </span>
              <span>{t("steps.signIn")}</span>
            </li>
            <li
              className={styles.stepItem}
              data-active={Boolean(currentUser)}
              data-done={false}
              aria-current={currentUser ? "step" : undefined}
            >
              <span className={styles.stepNumber} aria-hidden="true">
                2
              </span>
              <span>{t("steps.confirm")}</span>
            </li>
          </ol>

          <div className={styles.body}>
            {busyAction === "redirect" ? (
              <div className={styles.noticeBox} role="status" aria-live="polite">
                <span className={styles.buttonSpinner} aria-hidden="true" />
                <span>{t("signIn.completingRedirect")}</span>
              </div>
            ) : null}

            {errorMessage ? (
              <div className={styles.errorBox} role="alert" aria-live="assertive">
                <WarningCircle aria-hidden="true" weight="bold" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {noticeMessage ? (
              <div className={styles.noticeBox} role="status" aria-live="polite">
                <Info aria-hidden="true" weight="bold" />
                <span>{noticeMessage}</span>
              </div>
            ) : null}

            {!currentUser ? (
              resetMode ? (
                <form className={styles.form} onSubmit={handlePasswordReset} noValidate>
                  <p className={styles.reauthDescription}>
                    {t("resetPassword.description")}
                  </p>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="delete-reset-email">{t("form.emailLabel")}</label>
                    <div className={styles.inputShell}>
                      <EnvelopeSimple aria-hidden="true" />
                      <input
                        id="delete-reset-email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder={t("form.emailPlaceholder")}
                        disabled={busy}
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.actions}>
                    <button
                      type="submit"
                      className={styles.primaryAction}
                      disabled={busy}
                    >
                      {busyAction === "reset-password" ? (
                        <>
                          <span className={styles.buttonSpinner} aria-hidden="true" />
                          <span>{t("resetPassword.sending")}</span>
                        </>
                      ) : (
                        <>
                          <span>{t("resetPassword.submit")}</span>
                          <ArrowRight aria-hidden="true" weight="bold" />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryAction}
                      disabled={busy}
                      onClick={() => {
                        setResetMode(false);
                        setErrorMessage(null);
                      }}
                    >
                      {t("resetPassword.back")}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className={styles.socialGrid}>
                    <button
                      type="button"
                      className={styles.secondaryAction}
                      disabled={busy}
                      onClick={() => handleSocialSignIn("google.com")}
                    >
                      {busyAction === "google.com" ? (
                        <span className={styles.buttonSpinner} aria-hidden="true" />
                      ) : (
                        <GoogleBrandLogo />
                      )}
                      <span>{t("signIn.google")}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryAction}
                      disabled={busy}
                      onClick={() => handleSocialSignIn("apple.com")}
                    >
                      {busyAction === "apple.com" ? (
                        <span className={styles.buttonSpinner} aria-hidden="true" />
                      ) : (
                        <AppleBrandLogo />
                      )}
                      <span>{t("signIn.apple")}</span>
                    </button>
                  </div>

                  <div className={styles.divider} aria-hidden="true">
                    <span>{t("signIn.orEmail")}</span>
                  </div>

                  <form className={styles.form} onSubmit={handleEmailSignIn} noValidate>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="delete-account-email">{t("form.emailLabel")}</label>
                      <div className={styles.inputShell}>
                        <EnvelopeSimple aria-hidden="true" />
                        <input
                          id="delete-account-email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            setErrorMessage(null);
                          }}
                          placeholder={t("form.emailPlaceholder")}
                          disabled={busy}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.fieldGroup}>
                      <div className={styles.fieldHeader}>
                        <label htmlFor="delete-account-password">
                          {t("form.passwordLabel")}
                        </label>
                        <button
                          type="button"
                          className={styles.linkButton}
                          disabled={busy}
                          onClick={() => {
                            setResetMode(true);
                            setErrorMessage(null);
                            setNoticeMessage(null);
                          }}
                        >
                          {t("form.forgotPassword")}
                        </button>
                      </div>
                      <div className={styles.inputShell}>
                        <LockKey aria-hidden="true" />
                        <input
                          id="delete-account-password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(event) => {
                            setPassword(event.target.value);
                            setErrorMessage(null);
                          }}
                          placeholder={t("form.passwordPlaceholder")}
                          disabled={busy}
                          required
                        />
                        <button
                          type="button"
                          className={styles.visibilityToggle}
                          aria-label={
                            showPassword
                              ? t("form.hidePassword")
                              : t("form.showPassword")
                          }
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((value) => !value)}
                        >
                          {showPassword ? <EyeSlash /> : <Eye />}
                        </button>
                      </div>
                    </div>

                    <div className={styles.actions}>
                      <button
                        type="submit"
                        className={styles.primaryAction}
                        disabled={busy}
                      >
                        {busyAction === "email" ? (
                          <>
                            <span className={styles.buttonSpinner} aria-hidden="true" />
                            <span>{t("signIn.signingIn")}</span>
                          </>
                        ) : (
                          <>
                            <span>{t("signIn.submit")}</span>
                            <ArrowRight aria-hidden="true" weight="bold" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )
            ) : (
              <>
                <div className={styles.accountBar}>
                  <div className={styles.accountIdentity}>
                    <At aria-hidden="true" weight="bold" />
                    <span>
                      {t("signedIn.accountLabel")} <strong>{accountLabel}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.switchAccountButton}
                    disabled={busy}
                    onClick={handleSignOut}
                  >
                    <SignOut aria-hidden="true" weight="bold" />
                    <span>{t("signedIn.switchAccount")}</span>
                  </button>
                </div>

                <div className={styles.dangerCallout}>
                  <strong>{t("confirm.warningTitle")}</strong>
                  <p>{t("confirm.warningBody")}</p>
                </div>

                {verificationReady ? (
                  <>
                    <div className={styles.verifiedBadge}>
                      <ShieldCheck aria-hidden="true" weight="bold" />
                      <span>{t("confirm.verifiedBadge")}</span>
                    </div>

                    <label className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        checked={acknowledged}
                        disabled={busy}
                        onChange={(event) => {
                          setAcknowledged(event.target.checked);
                          setErrorMessage(null);
                        }}
                      />
                      <span>{t("confirm.checkbox")}</span>
                    </label>

                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.dangerAction}
                        disabled={busy || !acknowledged}
                        onClick={handleConfirmDeletion}
                      >
                        {busyAction === "delete" ? (
                          <>
                            <span className={styles.buttonSpinner} aria-hidden="true" />
                            <span>{t("confirm.deleting")}</span>
                          </>
                        ) : (
                          <>
                            <Trash aria-hidden="true" weight="bold" />
                            <span>{t("confirm.submit")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={styles.reauthBox}>
                    <h3 className={styles.reauthTitle}>{t("reauth.title")}</h3>
                    <p className={styles.reauthDescription}>
                      {appleLinked
                        ? t("reauth.appleRequired")
                        : t("reauth.description")}
                    </p>

                    {requiredProviders.includes("password") ? (
                      <form
                        className={styles.form}
                        onSubmit={(event) => handleReauthenticate("password", event)}
                        noValidate
                      >
                        <div className={styles.fieldGroup}>
                          <label htmlFor="delete-reauth-password">
                            {t("reauth.passwordLabel")}
                          </label>
                          <div className={styles.inputShell}>
                            <LockKey aria-hidden="true" />
                            <input
                              id="delete-reauth-password"
                              type={showReauthPassword ? "text" : "password"}
                              autoComplete="current-password"
                              value={reauthPassword}
                              onChange={(event) => {
                                setReauthPassword(event.target.value);
                                setErrorMessage(null);
                              }}
                              placeholder={t("form.passwordPlaceholder")}
                              disabled={busy}
                              required
                            />
                            <button
                              type="button"
                              className={styles.visibilityToggle}
                              aria-label={
                                showReauthPassword
                                  ? t("form.hidePassword")
                                  : t("form.showPassword")
                              }
                              aria-pressed={showReauthPassword}
                              onClick={() => setShowReauthPassword((value) => !value)}
                            >
                              {showReauthPassword ? <EyeSlash /> : <Eye />}
                            </button>
                          </div>
                        </div>
                        <div className={styles.actions}>
                          <button
                            type="submit"
                            className={styles.primaryAction}
                            disabled={busy}
                          >
                            {busyAction === "reauth-password" ? (
                              <>
                                <span
                                  className={styles.buttonSpinner}
                                  aria-hidden="true"
                                />
                                <span>{t("reauth.verifying")}</span>
                              </>
                            ) : (
                              <>
                                <span>{t("reauth.verifyPassword")}</span>
                                <ArrowRight aria-hidden="true" weight="bold" />
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    ) : null}

                    {requiredProviders.some((provider) => provider !== "password") ? (
                      <div className={styles.actions}>
                        {requiredProviders.includes("google.com") ? (
                          <button
                            type="button"
                            className={styles.secondaryAction}
                            disabled={busy}
                            onClick={() => handleReauthenticate("google.com")}
                          >
                            {busyAction === "reauth-google.com" ? (
                              <span className={styles.buttonSpinner} aria-hidden="true" />
                            ) : (
                              <GoogleBrandLogo />
                            )}
                            <span>{t("reauth.verifyGoogle")}</span>
                          </button>
                        ) : null}
                        {requiredProviders.includes("apple.com") ? (
                          <button
                            type="button"
                            className={styles.secondaryAction}
                            disabled={busy}
                            onClick={() => handleReauthenticate("apple.com")}
                          >
                            {busyAction === "reauth-apple.com" ? (
                              <span className={styles.buttonSpinner} aria-hidden="true" />
                            ) : (
                              <AppleBrandLogo />
                            )}
                            <span>{t("reauth.verifyApple")}</span>
                          </button>
                        ) : null}
                      </div>
                    ) : null}

                    {requiredProviders.length === 0 ? (
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.secondaryAction}
                          disabled={busy}
                          onClick={handleSignOut}
                        >
                          {t("signedIn.switchAccount")}
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
              </>
            )}

            <noscript>
              <p className={styles.noscriptNote}>{t("noscript")}</p>
            </noscript>
          </div>
        </>
      )}
    </section>
  );
}
