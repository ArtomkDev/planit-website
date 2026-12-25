"use client";

import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeSlash, Trash, CheckCircle, ArrowUpRight } from "@phosphor-icons/react";
import { FcGoogle } from "react-icons/fc";
import { AppleBrandLogo } from "@/components/ui/BrandIcons";
import { BlymLoader, StarsLoader } from "@/components/ui/Loaders";
import { APP_URL, SUPPORT_URL } from "@/lib/site";
import { appleWebEnabled, deletionError, pendingDeletion, remember } from "@/lib/account-deletion";
import type { DeletionSession } from "@/lib/account-deletion-client";
import styles from "../auth/AuthAction.module.css";

type Step = "login" | "reset" | "sent" | "review" | "apple" | "accepted" | "existing" | "uncertain";
type Busy = "login" | "reset" | "google" | "apple" | "submit" | "lookup" | "redirect" | "restore";
const client = () => import("@/lib/account-deletion-client");
const textButton = "inline-flex min-h-11 items-center gap-1 font-bold text-brand-strong underline underline-offset-4 hover:decoration-2 disabled:opacity-60";
const socialButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-site-border-strong bg-site-surface px-3 py-2 font-bold hover:border-brand-strong hover:bg-site-surface-muted disabled:not-aria-busy:opacity-60";

export function AccountDeletionPanel({ locale }: { locale: "uk" | "en" }) {
  const t = useTranslations("AccountDeletion");
  const legal = useTranslations("LegalDocument");
  const passwordText = useTranslations("AuthAction.reset");
  const [step, setStep] = useState<Step>("login");
  const [busy, setBusy] = useState<Busy | null>("restore");
  const [error, setError] = useState<ReturnType<typeof deletionError> | "noReceipt" | null>(null);
  const [email, setEmail] = useState("");
  const [show, setShow] = useState(false);
  const [checked, setChecked] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [session, setSession] = useState<DeletionSession | null>(null);
  const current = useRef<DeletionSession | null>(null);
  const password = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = useRef(false);
  const working = useRef(false);

  function changeStep(next: Step) {
    setStep(next);
    setError(null);
    setShow(false);
    setChecked(false);
    if (password.current) password.current.value = "";
    requestAnimationFrame(() => heading.current?.focus());
  }

  function clearSession() {
    void current.current?.close().catch(() => undefined);
    current.current = null;
    setSession(null);
    setEmail("");
  }

  function signedIn(result: DeletionSession) {
    if (!active.current) {
      void result.close().catch(() => undefined);
      return;
    }
    current.current = result;
    setSession(result);
    setEmail("");
    changeStep(result.account.needsApple ? "apple" : "review");
  }

  async function run(action: Busy, task: () => Promise<void>) {
    if (working.current || !active.current || window.self !== window.top) return;
    working.current = true;
    setBusy(action);
    setError(null);
    try {
      await task();
    } catch (cause) {
      const message = deletionError(cause);
      if (action === "submit" || action === "apple" || message === "expired") {
        clearSession();
        changeStep("login");
      }
      setError(message);
    } finally {
      working.current = false;
      setBusy(null);
    }
  }

  async function lookup(id: string) {
    changeStep("uncertain");
    setReceipt(id);
    if (await (await client()).receiptAccepted(id)) {
      remember("receipt", null);
      changeStep("accepted");
    } else {
      setError("noReceipt");
    }
  }

  const resume = useEffectEvent(() => {
    if (window.self !== window.top) { setError("browser"); return; }
    const pending = pendingDeletion();
    if (pending?.receipt) void run("lookup", () => lookup(pending.receipt));
    else if (pending?.redirect) void run("redirect", async () => signedIn(await (await client()).resumeLogin()));
    else setBusy(null);
  });

  useEffect(() => {
    active.current = true;
    // Defer consumption until the component is mounted, including in Strict Mode.
    const timer = window.setTimeout(resume, 0);
    return () => {
      active.current = false;
      window.clearTimeout(timer);
      void current.current?.close().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    if (!session || busy) return;
    const expire = () => {
      if (Date.now() >= session.account.expiresAt && !working.current) {
        clearSession();
        changeStep("login");
        setError("expired");
      }
    };
    const timer = window.setTimeout(expire, Math.max(0, session.account.expiresAt - Date.now()));
    window.addEventListener("pageshow", expire);
    document.addEventListener("visibilitychange", expire);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", expire);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [session, busy]);

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "reset") {
      void run("reset", async () => {
        await (await client()).resetPassword(email, locale);
        changeStep("sent");
      });
    } else {
      const secret = password.current?.value;
      if (secret) void run("login", async () => signedIn(await (await client()).passwordLogin(email, secret)));
    }
  }

  function submitDeletion() {
    if (!session || !checked || step !== "review") return;
    void run("submit", async () => {
      const result = await session.submit(checked);
      clearSession();
      if (result.status === "uncertain") setReceipt(result.receipt);
      else remember("receipt", null);
      changeStep(result.status);
    });
  }

  const done = step === "accepted" || step === "existing";
  const invalid = error === "email" || error === "credentials";
  const label = (text: string, action: Busy) => (
    <span className="relative">
      {text}
      {busy === action && <span className="absolute inset-y-0 left-full ml-1.5 grid place-items-center"><StarsLoader size={20} /></span>}
    </span>
  );
  return (
    <div id="delete-account" className="mt-6 grid min-w-0 grid-cols-1 gap-6 border-t border-site-border pt-6 text-sm leading-6 [overflow-wrap:anywhere] md:grid-cols-2 md:gap-8">
      <section data-requires-script aria-labelledby="deletion-title" className="min-w-0">
        <h2 id="deletion-title" ref={heading} tabIndex={-1} className="text-2xl font-black leading-tight tracking-tight text-site-text">
          {done && <CheckCircle aria-hidden weight="fill" className="mr-2 inline-block size-6 text-[var(--site-success)]" />}
          {t(`title.${step}`)}
        </h2>
        {busy === "redirect" && <div role="status" className="mt-3 flex flex-col items-center gap-1 py-6 font-bold">
          <BlymLoader />{t("working")}
        </div>}
        <fieldset disabled={busy !== null} hidden={busy === "redirect"} className="mt-3 grid min-w-0 grid-cols-1 gap-3 disabled:cursor-wait">
          {(step === "login" || step === "reset") && <>
            {step === "login" ? <>
              <p className="text-site-muted">{t("intro")}</p>
              <div className="grid grid-cols-1 gap-2">
                <button type="button" className={socialButton} aria-busy={busy === "google"}
                  onClick={() => run("google", async () => signedIn(await (await client()).socialLogin("google.com", locale)))}>
                  {busy === "google" ? <StarsLoader size={20} /> : <FcGoogle aria-hidden className="size-5 shrink-0" />}{t("google")}
                </button>
                {appleWebEnabled && <button type="button" className={socialButton} aria-busy={busy === "apple"}
                  onClick={() => run("apple", async () => signedIn(await (await client()).socialLogin("apple.com", locale)))}>
                  {busy === "apple" ? <StarsLoader size={20} /> : <AppleBrandLogo className="size-5 shrink-0" />}{t("apple")}
                </button>}
              </div>
              <div className="flex items-center gap-3 text-site-muted"><span className="grow border-t border-site-border" />{t("or")}<span className="grow border-t border-site-border" /></div>
            </> : <p className="text-site-muted">{t("resetHelp")}</p>}
            <form method="post" onSubmit={submitLogin} className="grid min-w-0 grid-cols-1 gap-3">
              <div className={styles.fieldGroup + " min-w-0"}>
                <label htmlFor="delete-email">{t("email")}</label>
                <div className={styles.inputShell + " min-w-0"}>
                  <input id="delete-email" type="email" required autoComplete="username" autoCapitalize="none"
                    spellCheck={false} maxLength={254} value={email} onChange={e => { setEmail(e.target.value); setError(null); }}
                    aria-invalid={invalid} aria-describedby={invalid ? "deletion-error" : undefined} />
                </div>
              </div>
              {step === "login" && <div className={styles.fieldGroup + " min-w-0"}>
                <label htmlFor="delete-password">{t("password")}</label>
                <div className={styles.inputShell + " min-w-0"}>
                  <input id="delete-password" ref={password} required type={show ? "text" : "password"} autoComplete="current-password"
                    aria-invalid={error === "credentials"} aria-describedby={error === "credentials" ? "deletion-error" : undefined}
                    onChange={() => setError(null)} />
                  <button type="button" className={styles.visibilityToggle} onClick={() => setShow(value => !value)}
                    aria-pressed={show} aria-label={passwordText(show ? "hidePassword" : "showPassword")}>
                    {show ? <EyeSlash aria-hidden /> : <Eye aria-hidden />}
                  </button>
                </div>
              </div>}
              <button className={styles.primaryAction} type="submit" aria-busy={busy === step}>{label(t(step === "login" ? "signIn" : "send"), step)}</button>
            </form>
            {step === "login" && <button type="button" className={textButton + " justify-self-start"} onClick={() => changeStep("reset")}>{t("forgot")}</button>}
          </>}
          {step === "sent" && <p role="status">{t("sent")}</p>}
          {(step === "reset" || step === "sent") && <button type="button" className={textButton} onClick={() => changeStep("login")}>{t("back")}</button>}
          {session && <>
            <p className="rounded-lg bg-site-surface-muted p-3 text-base font-bold [word-break:break-word]"><bdi>{session.account.label}</bdi></p>
            {step === "apple" && <>
              <p>{t("verifyApple")}</p>
              {appleWebEnabled ? <button type="button" className={socialButton} aria-busy={busy === "apple"}
                onClick={() => run("apple", async () => signedIn(await session.verifyApple(locale)))}>
                {busy === "apple" ? <StarsLoader size={20} /> : <AppleBrandLogo className="size-5 shrink-0" />}{t("confirmApple")}
              </button> : <p>{t("appleUnavailable")}</p>}
            </>}
            {step === "review" && <>
              <p>{t("scope")}</p>
              <p className="font-bold">{t("orbit")}</p>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                <input id="delete-confirm" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--site-error)]"
                  checked={checked} onChange={e => setChecked(e.target.checked)} />
                {t("acknowledge")}
              </label>
              <button type="button" className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[var(--site-error)] px-4 py-3 font-bold text-site-bg enabled:hover:brightness-90 disabled:cursor-not-allowed disabled:not-aria-busy:opacity-50"
                disabled={!checked} aria-busy={busy === "submit"} onClick={submitDeletion}>
                {busy === "submit" ? <StarsLoader size={20} /> : <Trash aria-hidden className="size-5 shrink-0" />}{t("submit")}</button>
            </>}
            <button type="button" className={textButton} onClick={() => { clearSession(); changeStep("login"); }}>{t("cancel")}</button>
          </>}
          {done && <div role="status" className="grid gap-3">
            <p>{t("accepted")}</p>
            <a className={textButton} href="#not-remote">{t("local")}</a>
          </div>}
          {step === "uncertain" && <>
            <p>{t("uncertain")}</p>
            <button type="button" className={styles.primaryAction} aria-busy={busy === "lookup"} onClick={() => run("lookup", () => lookup(receipt))}>{label(t("check"), "lookup")}</button>
            <button type="button" className={textButton} onClick={() => { remember("receipt", null); changeStep("login"); }}>{t("back")}</button>
          </>}
        </fieldset>
        {busy && busy !== "redirect" && busy !== "restore" && <p className="mt-3 font-bold" role="status">{t(busy === "submit" ? "submitting" : "working")}</p>}
        {error && <p className={styles.formError + " mt-3"} role="alert" id="deletion-error">{t(`errors.${error}`)}</p>}
      </section>
      <noscript><p>{t("noScript")}</p></noscript>
      <div className="min-w-0 self-start rounded-lg bg-site-surface-muted p-4 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight">{t(done ? "billing" : "before")}</h2>
        {!done && <p className="mt-2 text-site-muted">{legal("deleteWarning")}</p>}
        <p className="mt-2 text-site-muted">{t("billingHelp")}</p>
        {!done && <>
          <h2 className="mt-5 border-t border-site-border-strong pt-4 text-lg font-extrabold tracking-tight">{t("alternatives")}</h2>
          <a href={new URL("/settings/account/delete", APP_URL).href} className={textButton}>{legal("deleteAction")}<ArrowUpRight aria-hidden className="size-4 shrink-0" /></a>
          <div><a href="#in-app" className={textButton}>{t("inApp")}</a></div>
          {!appleWebEnabled && step === "login" && <p className="my-2 text-site-muted">{t("appleUnavailable")}</p>}
        </>}
        <a href={SUPPORT_URL} className={textButton}>{legal("supportAction")}</a>
      </div>
    </div>
  );
}
