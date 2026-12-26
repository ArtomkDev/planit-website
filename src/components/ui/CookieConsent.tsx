"use client";

import { ArrowRight, CaretDown, Cookie, X } from "@phosphor-icons/react";
import { IntentLink } from "./IntentLink";
import { LinkLoader } from "./Loaders";
import { useLocale, useTranslations } from "next-intl";
import { createContext, useContext, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CookieChoice as CookieConsentChoice } from "@/lib/cookie-preferences";
import { parseCookiePreference } from "@/lib/cookie-preferences";
import { isAnalyticsPage } from "@/lib/analytics-consent";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

const storageKey = "planit-cookie-consent";
const preferencesEvent = "planit:cookie-preferences";
function readConsent(): CookieConsentChoice | null {
  try {
    return parseCookiePreference(window.localStorage.getItem(storageKey));
  } catch { /* Treat unreadable storage as no consent. */ }
  return null;
}
const subscribe = () => () => {};
type Notice = { panel: ReactNode; expandLabel: string; collapseLabel: string };
const FirstVisit = createContext<Notice | null>(null);

const floatingQuery = "(min-width: 80rem) and (min-height: 56.25rem)";
function subscribeToSize(notify: () => void) {
  const query = window.matchMedia(floatingQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

// Keep the form out of the way once the visitor scrolls past the introduction.
function FloatingNotice({ panel, expandLabel, collapseLabel }: Notice) {
  const [collapsed, setCollapsed] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.85 && !holder.current?.contains(document.activeElement)) {
        setCollapsed(true);
      }
    }, { threshold: 0.85 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  return createPortal(
    <div className="floating-cookie" ref={holder} onKeyDown={event => {
      if (event.key === "Escape" && !collapsed && !event.defaultPrevented) {
        setCollapsed(true);
        toggle.current?.focus();
      }
    }}>
      <button ref={toggle} type="button" aria-label={collapsed ? expandLabel : collapseLabel}
        aria-expanded={!collapsed} aria-controls="floating-cookie-body" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <Cookie size={25} weight="duotone" aria-hidden="true" /> : <X size={17} weight="bold" aria-hidden="true" />}
      </button>
      <div id="floating-cookie-body" hidden={collapsed}>{panel}</div>
    </div>, document.body,
  );
}

export function FirstVisitConsent() {
  const notice = useContext(FirstVisit);
  const visible = Boolean(notice);
  const floating = useSyncExternalStore(subscribeToSize, () => window.matchMedia(floatingQuery).matches, () => false);
  const aligned = useRef(false);
  useEffect(() => {
    if (!visible || aligned.current) return;
    aligned.current = true;
    // A fragment may have been positioned before the inline notice was mounted.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.closest("main") && !target.closest("#top")) {
      const top = target.getBoundingClientRect().top;
      if (top >= 0 && top < window.innerHeight + 200) target.scrollIntoView({ behavior: "instant" });
    }
  }, [visible]);
  return floating && notice ? <FloatingNotice {...notice} /> : notice?.panel;
}

export function CookieConsent({ children }: { children: ReactNode }) {
  const t = useTranslations("CookieConsent");
  const locale = useLocale();
  const analyticsAllowed = isAnalyticsPage(usePathname());
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [choice, setChoice] = useState<CookieConsentChoice | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const effective = choice ?? (mounted ? readConsent() : null);
  const visible = mounted && (preferencesOpen || (!effective && analyticsAllowed));

  useEffect(() => {
    function reopen() {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPreferencesOpen(true);
    }
    function storageChanged(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setChoice(readConsent());
    }
    window.addEventListener(preferencesEvent, reopen);
    window.addEventListener("storage", storageChanged);
    return () => {
      window.removeEventListener(preferencesEvent, reopen);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);
  useEffect(() => {
    if (preferencesOpen) dialog.current?.showModal();
  }, [preferencesOpen]);
  useEffect(() => {
    if (!analyticsAllowed || effective !== "accepted") return;
    let active = true;
    let revoke: (() => void) | undefined;
    void import("@/lib/firebase").then(analytics => {
      if (!active) return;
      revoke = analytics.denyFirebaseAnalyticsConsent;
      return analytics.updateFirebaseAnalyticsConsent("accepted");
    }).catch(() => revoke?.());
    return () => {
      active = false;
      revoke?.();
    };
  }, [effective, analyticsAllowed]);
  function choose(next: CookieConsentChoice) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ choice: next, version: 1, updatedAt: new Date().toISOString() }));
    } catch { /* Keep the choice for this session. */ }
    if (!preferencesOpen) {
      const primary = document.querySelector<HTMLElement>("[data-hero-actions] a");
      const floating = document.querySelector(".floating-cookie");
      // On a phone the introduction may be a full screen above the cookie notice.
      const target = primary && primary.getBoundingClientRect().top >= 64
        ? primary : floating ? null : document.getElementById("why-title");
      requestAnimationFrame(() => {
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "nearest", behavior: "instant" });
      });
    }
    setChoice(next);
    close();
  }
  function close() {
    dialog.current?.close();
    setPreferencesOpen(false);
    setShowDetails(false);
    returnFocus.current?.focus();
    returnFocus.current = null;
  }
  const analyticsBadge = !effective ? t("analyticsOptional") : t(effective === "accepted" ? "analyticsOn" : "analyticsOff");

  const panel = visible && <aside data-snow="15"
    aria-labelledby="cookie-consent-title" aria-describedby="cookie-consent-description"
    className="rounded-3xl border border-site-border bg-site-surface p-4 text-left sm:p-5"
    onKeyDown={event => {
      if (event.key === "Escape" && !preferencesOpen && showDetails) {
        event.preventDefault();
        setShowDetails(false);
        details.current?.focus();
      }
    }}>
    <div className="flex items-center gap-3">
      <Cookie aria-hidden="true" size={28} weight="duotone" className="shrink-0 -rotate-12 text-brand-strong" />
      <h2 id="cookie-consent-title" className="min-w-0 flex-1 text-base sm:text-lg font-black leading-tight tracking-tight text-site-text">{t("title")}</h2>
      {preferencesOpen && <button type="button" onClick={close} aria-label={t("close")} className="-mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-site-muted hover:bg-site-surface-muted">
        <X aria-hidden="true" size={18} weight="bold" />
      </button>}
    </div>
    <p id="cookie-consent-description" className="mt-2 text-sm leading-[22px] sm:mt-3 text-site-muted">{t("description")}</p>
    <ul id="cookie-categories" hidden={!preferencesOpen && !showDetails} className="mt-4 rounded-2xl border border-site-border bg-site-surface-muted px-3.5">
      {[
        { title: t("necessaryTitle"), description: t("necessaryDescription"), badge: t("necessaryBadge"), active: true },
        { title: t("analyticsTitle"), description: t("analyticsDescription"), badge: analyticsBadge, active: effective === "accepted" },
      ].map((category) => <li key={category.title} className="flex items-center gap-3 border-b border-site-border-strong py-3 last:border-b-0">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-site-text">{category.title}</p>
          <p className="text-[13px] leading-[18px] text-site-muted">{category.description}</p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold leading-[18px] ${category.active ? "border-brand-soft bg-brand-soft text-brand-strong" : "border-site-border-strong text-site-muted"}`}>{category.badge}</span>
      </li>)}
    </ul>
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" onClick={() => choose("rejected")} className="min-h-11 grow basis-[124px] rounded-[14px] border border-site-border-strong bg-site-surface-muted px-2 text-[13px] font-bold text-site-text hover:bg-site-bg sm:px-4 sm:text-sm">{t("reject")}</button>
      <button type="button" onClick={() => choose("accepted")} className="min-h-11 grow basis-[124px] rounded-[14px] border border-site-border-strong bg-site-surface-muted px-2 text-[13px] font-bold text-site-text hover:bg-site-bg sm:px-4 sm:text-sm">{t("accept")}</button>
    </div>
    <div className="-mb-2 mt-1 flex flex-wrap items-center justify-between gap-x-3 text-[13px] font-semibold text-site-muted">
      {!preferencesOpen && (
        <button ref={details} type="button" aria-controls="cookie-categories" aria-expanded={showDetails}
          onClick={() => setShowDetails(open => !open)}
          className="inline-flex min-h-11 items-center gap-1.5 hover:text-brand-strong">
          {t("details")}
          <CaretDown aria-hidden="true" size={14} weight="bold" className={showDetails ? "rotate-180" : ""} />
        </button>
      )}
      <IntentLink onClick={close} href={`/${locale}/wiki/cookies`} className="inline-flex min-h-11 items-center gap-1.5 hover:text-brand-strong">
        {t("policy")}
        <LinkLoader size={14}><ArrowRight aria-hidden="true" size={14} weight="bold" /></LinkLoader>
      </IntentLink>
    </div>
  </aside>;

  return (
    <FirstVisit.Provider value={!preferencesOpen && panel ? {
      panel: <div className="first-visit mx-auto mt-8 max-w-5xl lg:mt-2">{panel}</div>,
      expandLabel: t("title"),
      collapseLabel: t("collapse"),
    } : null}>
      {children}
      {preferencesOpen && (
        <dialog ref={dialog} aria-labelledby="cookie-consent-title" onCancel={close}
          className="m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-2rem))] overflow-y-auto rounded-3xl bg-site-surface text-site-text backdrop:bg-black/50">
          {panel}
        </dialog>
      )}
    </FirstVisit.Provider>
  );
}
