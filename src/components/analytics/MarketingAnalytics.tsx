"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { APP_STORE_URL, APP_URL, PLAY_MARKET_URL } from "@/lib/site";
import { isAnalyticsPage } from "@/lib/analytics-consent";
import { parseCookiePreference } from "@/lib/cookie-preferences";
import { createMarketingEvent, type MarketingEvent } from "@/lib/marketing-events";

export function MarketingAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isAnalyticsPage(pathname)) return;
    const seenDemos = new Set<string>();
    const appHref = new URL(APP_URL).href;
    const playHref = new URL(PLAY_MARKET_URL).href;
    const appStoreHref = new URL(APP_STORE_URL).href;
    let logMarketingEvent: typeof import("@/lib/firebase").logMarketingEvent | undefined;
    let firebaseImport: Promise<typeof import("@/lib/firebase")> | undefined;

    function hasConsent() {
      try {
        return parseCookiePreference(localStorage.getItem("planit-cookie-consent")) === "accepted";
      } catch {
        return false;
      }
    }

    function loadFirebase() {
      firebaseImport ??= import("@/lib/firebase").then((firebase) => {
        logMarketingEvent = firebase.logMarketingEvent;
        return firebase;
      }).catch((error: unknown) => {
        firebaseImport = undefined;
        throw error;
      });
      return firebaseImport;
    }

    function prewarm() {
      if (hasConsent()) void loadFirebase().catch(() => undefined);
    }

    function record(event: MarketingEvent | null) {
      if (!event || !hasConsent()) return;
      if (logMarketingEvent) {
        void logMarketingEvent(event).catch(() => undefined);
      } else {
        void loadFirebase().then((firebase) => firebase.logMarketingEvent(event)).catch(() => undefined);
      }
    }

    function interact(event: Event) {
      if (!hasConsent() || !(event.target instanceof Element)) return;
      const target = event.target;
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (event.type === "click" && link) {
        const platform = link.href === appHref ? "web" : link.href === playHref ? "android" : link.href === appStoreHref ? "ios" : null;
        if (platform) {
          const placement = link.closest("header") ? "header" : link.closest("footer") ? "footer" : link.closest("section[id]")?.id;
          record(createMarketingEvent("cta_click", { platform, placement: placement ?? "" }));
        }
      }
      if (target.closest("button,input,select,textarea")) {
        const article = target.closest("article[id^='feature-']");
        const feature = article?.id.replace("feature-", "");
        if (feature && !seenDemos.has(feature)) {
          const interaction = createMarketingEvent("demo_interaction", { feature });
          if (interaction) {
            seenDemos.add(feature);
            record(interaction);
          }
        }
      }
    }

    function toggle(event: Event) {
      if (event.target instanceof HTMLDetailsElement && event.target.open) {
        record(createMarketingEvent("faq_open", { question: event.target.dataset.faq ?? "" }));
      }
    }

    prewarm();
    window.addEventListener("planit:cookie-consent-change", prewarm);
    window.addEventListener("storage", prewarm);
    document.addEventListener("click", interact, true);
    document.addEventListener("change", interact);
    document.addEventListener("toggle", toggle, true);
    return () => {
      window.removeEventListener("planit:cookie-consent-change", prewarm);
      window.removeEventListener("storage", prewarm);
      document.removeEventListener("click", interact, true);
      document.removeEventListener("change", interact);
      document.removeEventListener("toggle", toggle, true);
    };
  }, [pathname]);

  return null;
}
