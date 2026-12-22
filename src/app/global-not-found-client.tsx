"use client";

import {
  ArrowLeft,
  ArrowRight,
  HouseLine,
} from "@phosphor-icons/react";
import Link from "next/link";
import { NextIntlClientProvider } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";
import { Header } from "@/components/layout/Header";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { saveLocalePreference } from "@/lib/locale-preference";
import type dictionary from "@/i18n/locales/en.json";
import styles from "./GlobalNotFound.module.css";

type Locale = "uk" | "en";
type Messages = Record<Locale, Pick<typeof dictionary, "Navigation" | "NotFound">>;

const localeChangeEvent = "planit:404-locale-change";

function subscribeToLocale(callback: () => void) {
  const refreshLocale = () => callback();
  const hydrationCheck = window.setTimeout(refreshLocale, 0);

  window.addEventListener("popstate", refreshLocale);
  window.addEventListener(localeChangeEvent, refreshLocale);

  return () => {
    window.clearTimeout(hydrationCheck);
    window.removeEventListener("popstate", refreshLocale);
    window.removeEventListener(localeChangeEvent, refreshLocale);
  };
}

const getServerLocale = (): Locale => "uk";

function getClientLocale(): Locale {
  const pathLocale = window.location.pathname.split("/")[1];

  if (pathLocale === "uk" || pathLocale === "en") {
    return pathLocale;
  }

  try {
    const savedLocale = window.localStorage.getItem("planit:locale");
    if (savedLocale === "uk" || savedLocale === "en") {
      return savedLocale;
    }
  } catch {
    // Fall back to the browser language when storage is unavailable.
  }

  return window.navigator.language.toLowerCase().startsWith("en") ? "en" : "uk";
}

const digits = {
  4: ["#..#.", "#..#.", "#..#.", "#####", "...#.", "...#.", "...#."],
  0: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
};
const pixels = ([4, 0, 4] as const).flatMap((digit, index) =>
  digits[digit].flatMap((row, y) => [...row].flatMap((cell, x) => cell === "#" ? [[x + index * 6, y]] : [])));
// The last digit has lost a few squares.
const loose = [[17.6, 0.4, 14], [19, 2.2, -12], [18.4, 5.1, 22], [20.4, 4, 8], [20.9, 6.3, -20]];
const missing = new Set(["15,0", "16,3", "15,6"]);

function PixelCode() {
  return (
    <svg aria-hidden="true" viewBox="-4 0 26 7.4" className={styles.code}>
      {pixels.filter(([x, y]) => !missing.has(`${x},${y}`)).map(([x, y]) => <rect key={`${x},${y}`} x={x} y={y} width=".88" height=".88" />)}
      {loose.map(([x, y, turn], index) => (
        <g key={index} transform={`rotate(${turn} ${x} ${y})`}>
          <rect className={styles.loose} style={{ animationDelay: `${index * 70}ms` }} x={x} y={y} width=".88" height=".88" />
        </g>
      ))}
    </svg>
  );
}

function NotFoundContent({ locale, messages }: { locale: Locale; messages: Messages }) {
  const content = messages[locale].NotFound;
  const homeHref = `/${locale}`;

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.assign(homeHref);
  }

  function changeLocale() {
    const targetLocale: Locale = locale === "uk" ? "en" : "uk";
    const pathWithoutLocales = window.location.pathname.replace(
      /^(?:\/(?:en|uk))+(?=\/|$)/,
      "",
    );
    const normalizedPath = pathWithoutLocales === "/" ? "" : pathWithoutLocales;
    const nextUrl = `/${targetLocale}${normalizedPath}${window.location.search}${window.location.hash}`;

    saveLocalePreference(targetLocale);
    window.history.replaceState(window.history.state, "", nextUrl);
    window.dispatchEvent(new Event(localeChangeEvent));
  }

  return (
    <div className={styles.root}>
      <Header
        documentNavigation
        onLocaleChange={changeLocale}
      />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <div aria-hidden className={`${styles.grid} squared-fade`} />

        <section className={styles.content}>
          <PixelCode />
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.description}>{content.description}</p>

          <div className={styles.actions}>
            <a href={homeHref} className={styles.primaryAction}>
              <HouseLine className="h-5 w-5" weight="bold" />
              {content.home}
              <ArrowRight
                className={`${styles.arrow} h-4 w-4`}
                weight="bold"
              />
            </a>
            <noscript>
              <Link className={styles.secondaryAction} href="/en" lang="en">{messages.en.NotFound.languageHome}</Link>
            </noscript>
            <button
              data-requires-script
              type="button"
              onClick={goBack}
              className={styles.secondaryAction}
            >
              <ArrowLeft className="h-4 w-4" weight="bold" />
              {content.back}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export function GlobalNotFoundClient({ messages }: { messages: Messages }) {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getClientLocale,
    getServerLocale,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <NextIntlClientProvider
      key={locale}
      messages={messages[locale]}
      locale={locale}
      timeZone="Europe/Kyiv"
    >
      <ThemeProvider>
        <NotFoundContent locale={locale} messages={messages} />
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
