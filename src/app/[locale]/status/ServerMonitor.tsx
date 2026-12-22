"use client";

import { ArrowClockwise, Browser, CalendarBlank, Cloud, Globe, SignIn } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";

const refreshInterval = 5 * 60_000;
const icons = { website: Globe, web: Browser, auth: SignIn, schedules: CalendarBlank, storage: Cloud };
const colors = {
  up: "text-(--site-success)",
  down: "text-(--site-error)",
  retrying: "text-brand-strong",
  unknown: "text-site-muted",
};
type Service = keyof typeof icons;
type Check = { id: Service; state: keyof typeof colors; ms: number | null; passed: number; total: number };
type Incident = { id: Service; startedAt: number; lastFailedAt: number; recoveredAt: number | null };
type Summary = { checkedAt: number; startedAt: number; stale: boolean; checks: Check[]; incidents: Incident[] };

function valid(data: Summary) {
  return Number.isSafeInteger(data?.checkedAt) && Number.isSafeInteger(data.startedAt)
    && typeof data.stale === "boolean" && Array.isArray(data.checks) && data.checks.length === Object.keys(icons).length
    && new Set(data.checks.map(check => check.id)).size === data.checks.length
    && data.checks.every(check => Object.hasOwn(icons, check.id) && Object.hasOwn(colors, check.state)
      && Number.isInteger(check.passed) && Number.isInteger(check.total)
      && (check.state === "up" ? Number.isInteger(check.ms) : check.ms === null))
    && Array.isArray(data.incidents) && data.incidents.every(item => Object.hasOwn(icons, item.id)
      && Number.isSafeInteger(item.startedAt) && Number.isSafeInteger(item.lastFailedAt)
      && (item.recoveredAt === null || Number.isSafeInteger(item.recoveredAt)));
}

// The static Firebase Hosting export has no status API. Only the local
// preview server can read the monitor history.
const subscribe = () => () => {};
const isLocalPreview = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

export function ServerMonitor() {
  const t = useTranslations("Status");
  const local = useSyncExternalStore(subscribe, isLocalPreview, () => false);
  return (
    <>
      <p className="mt-4 leading-7 text-site-muted">{t(local ? "scope" : "publicScope")}</p>
      {local && <LocalMonitor />}
    </>
  );
}

function LocalMonitor() {
  const t = useTranslations("Status");
  const locale = useLocale();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let pending: AbortController | null = null;
    let timer: number | undefined;
    let nextRead = 0;
    async function readStatus() {
      window.clearTimeout(timer);
      if (pending || document.hidden) return;
      const now = Date.now();
      if (now < nextRead) {
        timer = window.setTimeout(readStatus, nextRead - now);
        return;
      }
      nextRead = now + refreshInterval;
      const controller = new AbortController();
      pending = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch("/api/status", { cache: "no-store", credentials: "omit", signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        if (active) setSummary(valid(data) ? data : null);
      } catch {
        if (active) setSummary(null);
      } finally {
        window.clearTimeout(timeout);
        pending = null;
        if (active) {
          setLoading(false);
          if (!document.hidden) timer = window.setTimeout(readStatus, Math.max(0, nextRead - Date.now()));
        }
      }
    }
    void readStatus();
    document.addEventListener("visibilitychange", readStatus);
    return () => {
      active = false;
      pending?.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", readStatus);
    };
  }, [attempt]);

  // Expire a result on time even if the next network request is several minutes away.
  useEffect(() => {
    if (!summary || summary.stale) return;
    const expiresAt = summary.checkedAt + 10 * 60_000;
    const timer = window.setTimeout(() => {
      setSummary(current => current === summary ? { ...summary, stale: true } : current);
    }, Math.max(0, expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [summary]);

  const dates = new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "medium" });
  const offline = summary?.checks.every(check => check.state === "unknown");
  return (
    <div className="[@media(scripting:none)]:hidden">
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="text-2xl font-bold tracking-tight">{t("services")}</h2>
        <button type="button" disabled={loading} onClick={() => { setLoading(true); setAttempt(value => value + 1); }}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-strong underline-offset-4 enabled:hover:underline disabled:opacity-60">
          <ArrowClockwise aria-hidden="true" weight="bold" size={18} className={loading ? "motion-safe:animate-spin" : ""} />
          {t(loading ? "checking" : "refresh")}
        </button>
      </div>
      <div role="status" className="mt-1 text-sm leading-6 text-site-muted tabular-nums">
        {summary ? t("checked", { time: dates.format(summary.checkedAt) }) : !loading && t("unavailable")}
        {summary && (summary.stale || offline) && <p className="font-bold">{t(summary.stale ? "stale" : "offline")}</p>}
      </div>
      {summary && (
        <>
          <dl className="mt-4 divide-y divide-site-border rounded-3xl border border-site-border bg-site-surface px-5 sm:px-6">
            {summary.checks.map(({ id, ms, state, passed, total }) => {
              const Icon = icons[id];
              const status = summary.stale ? "unknown" : state;
              return (
                <div key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="flex w-full items-center gap-3 font-bold sm:w-auto">
                    <Icon size={24} weight="duotone" aria-hidden="true" className="shrink-0 text-brand-strong" />
                    {t(`names.${id}`)}
                  </dt>
                  <dd className={`flex flex-wrap items-center gap-2 text-sm font-bold tabular-nums ${colors[status]}`}>
                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
                    {id === "storage" && status === "up" ? t("reachable") : t(`states.${status}`)}
                    {status === "up" && ms !== null && <span className="font-normal text-site-muted sm:order-first">{t("latency", { ms })}</span>}
                  </dd>
                  {total > 0 && <dd className="w-full text-sm text-site-muted sm:pl-9">{t("samples", { passed, total })}</dd>}
                </div>
              );
            })}
          </dl>
          <p className="mt-3 text-sm leading-6 text-site-muted">{t("limits")}</p>
          <h2 className="mt-9 text-2xl font-bold tracking-tight">{t("incidents")}</h2>
          <p className="mt-2 text-sm leading-6 text-site-muted">{t("history", { time: dates.format(summary.startedAt) })} {t("threshold")}</p>
          {summary.incidents.length === 0 && !summary.stale && !offline && <p className="mt-3">{t("clear")}</p>}
          <ul className="divide-y divide-site-border">
            {summary.incidents.map(({ id, startedAt, lastFailedAt, recoveredAt }) => (
              <li key={id + startedAt} className="py-4 text-sm leading-6 text-site-muted">
                <h3 className="text-base font-bold text-site-text">{t(`names.${id}`)}</h3>
                <p>{t("began", { time: dates.format(startedAt) })}</p>
                <p>{recoveredAt ? t("recovered", { time: dates.format(recoveredAt) })
                  : lastFailedAt === summary.checkedAt && !summary.stale ? t("ongoing")
                  : t("lastFailure", { time: dates.format(lastFailedAt) })}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
