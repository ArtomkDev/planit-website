"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./AuthAction.module.css";

function getRedirectLocale(lang: string | null) {
  const isUkrainian = /^uk(?:[-_]|$)/i;
  if (lang) return isUkrainian.test(lang) ? "uk" : "en";

  try {
    const savedLocale = window.localStorage.getItem("planit:locale");
    if (savedLocale === "uk" || savedLocale === "en") return savedLocale;
  } catch {
    // Browser languages are available even when storage is blocked.
  }

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const language of languages) {
    if (isUkrainian.test(language)) return "uk";
    if (/^en(?:[-_]|$)/i.test(language)) return "en";
  }
  return "uk";
}

export function AuthActionRedirect() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const locale = getRedirectLocale(params.get("lang"));
    const query = params.toString();

    window.location.replace(`/${locale}/auth/action${query ? `?${query}` : ""}`);
  }, [searchParams]);

  return (
    <main className={styles.redirectPage} aria-live="polite" aria-busy="true">
      <div className={styles.redirectContent}>
        <div className={styles.redirectMark} aria-hidden="true">P</div>
        <span className={styles.spinner} aria-hidden="true" />
        <p>Opening PlanIt…</p>
      </div>
    </main>
  );
}
