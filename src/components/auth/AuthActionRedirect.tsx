"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./AuthAction.module.css";

export function AuthActionRedirect({ waiting }: { waiting: Record<"en" | "uk", string> }) {
  const searchParams = useSearchParams();
  const locale = searchParams.get("lang") === "uk" ? "uk" : "en";

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const query = params.toString();

    window.location.replace(`/${locale}/auth/action${query ? `?${query}` : ""}`);
  }, [searchParams, locale]);

  return (
    <main className={styles.redirectPage} aria-live="polite" aria-busy="true">
      <div className={styles.redirectMark} aria-hidden="true">P</div>
      <div className={styles.redirectContent}>
        <span className={styles.spinner} aria-hidden="true" />
        <p lang={locale}>{waiting[locale]}</p>
      </div>
    </main>
  );
}
