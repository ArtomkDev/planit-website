"use client";

import { ArrowClockwise, Browser, CheckCircle, Globe, Question } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { StarsLoader } from "@/components/ui/Loaders";
import { APP_URL } from "@/lib/site";

type Result = { website: boolean; app: boolean; host: string; time: Date };

// The app host doesn't allow cross-origin HTML reads. A decoded image confirms
// its static hosting responded, unlike an opaque no-cors response (even on 500).
function checkApp(signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    const image = new Image();
    image.referrerPolicy = "no-referrer";
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    signal.addEventListener("abort", () => {
      image.removeAttribute("src");
      resolve(false);
    }, { once: true });
    const url = new URL("/apple-touch-icon.png", APP_URL);
    url.searchParams.set("check", String(Date.now()));
    image.src = url.href;
  });
}

async function checkWebsite(locale: string, signal: AbortSignal) {
  try {
    const response = await fetch(`/${locale}`, {
      method: "HEAD", cache: "no-store", credentials: "omit", redirect: "error", signal,
    });
    return response.ok && response.headers.get("content-type")?.startsWith("text/html") === true;
  } catch {
    return false;
  }
}

export function ConnectionCheck() {
  const locale = useLocale();
  const t = useTranslations("Status");
  const web = useTranslations("Platforms.items.web");
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    let active = true;
    Promise.all([checkWebsite(locale, controller.signal), checkApp(controller.signal)]).then(([website, app]) => {
      window.clearTimeout(timeout);
      if (active) setResult({ website, app, host: window.location.hostname, time: new Date() });
    });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [locale, attempt]);

  const sites = [
    { label: t("website"), host: result?.host, Icon: Globe, ok: result?.website },
    { label: web("title"), host: new URL(APP_URL).hostname, Icon: Browser, ok: result?.app },
  ];

  return (
    <>
      <noscript><p className="mt-6">{t("noScript")}</p></noscript>
      <div className="mt-6 rounded-3xl border border-site-border bg-site-surface p-5 sm:px-6 [@media(scripting:none)]:hidden">
        <div role="status" aria-atomic="true">
          <dl className="divide-y divide-site-border">
            {sites.map(({ label, host, Icon, ok }) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-4 first:pt-0">
                <dt className="flex items-center gap-2 sm:gap-3">
                  <Icon aria-hidden="true" weight="duotone" size={28} className="size-6 text-brand-strong sm:size-7" />
                  <span className="font-bold">
                    {label}
                    <span className="hidden min-h-5 text-sm font-normal text-site-muted sm:block">{host}</span>
                  </span>
                </dt>
                <dd className={`inline-flex items-center gap-1.5 text-sm font-bold sm:gap-2 ${ok ? "text-(--site-success)" : "text-site-muted"}`}>
                  {ok === undefined ? <><StarsLoader size={20} />{t("checking")}</> : ok ? (
                    <><CheckCircle aria-hidden="true" size={20} weight="fill" />{t("reachable")}</>
                  ) : (
                    <><Question aria-hidden="true" size={20} weight="fill" />{t("unknown")}</>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {result && (!result.app || !result.website) && <p className="pb-4 text-sm text-site-muted">{t("advice")}</p>}
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t sm:flex-row border-site-border pt-4">
          <span className="min-h-5 text-sm tabular-nums text-site-muted">
            {result && t("checked", { time: result.time.toLocaleTimeString(locale) })}
          </span>
          <button type="button" disabled={!result} onClick={() => { setResult(null); setAttempt(value => value + 1); }}
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-site-text px-5 py-2 text-sm font-bold text-site-bg transition-opacity enabled:hover:opacity-85 enabled:active:opacity-75 disabled:opacity-60">
            <ArrowClockwise aria-hidden="true" weight="bold" size={18} />
            {t("retry")}
          </button>
        </div>
      </div>
    </>
  );
}
