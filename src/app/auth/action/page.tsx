import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthActionRedirect } from "@/components/auth/AuthActionRedirect";
import { BlymLoader } from "@/components/ui/Loaders";
import styles from "@/components/auth/AuthAction.module.css";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";
import { SITE_URL, SUPPORT_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: en.AuthAction.entry.title,
  description: en.AuthAction.entry.description,
  robots: { index: false, follow: false },
  openGraph: { images: [`${SITE_URL}/opengraph-image`] },
  twitter: { images: [`${SITE_URL}/opengraph-image`] },
};

function RedirectFallback() {
  return (
    <main data-requires-script className={styles.redirectPage} aria-live="polite" aria-busy="true">
      <div className={styles.redirectContent}>
        <BlymLoader />
        <p lang="uk">{uk.AuthAction.entry.waiting}</p><p>{en.AuthAction.entry.waiting}</p>
      </div>
    </main>
  );
}

export default function AuthActionEntryPage() {
  return (
    <>
      <noscript>
        <main className="mx-auto max-w-xl space-y-8 px-6 py-16">
          {([["uk", uk], ["en", en]] as const).map(([lang, messages]) => (
            <section key={lang} lang={lang}>
              <p>{messages.AuthAction.entry.noScript}</p>
              <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center font-bold text-brand-strong underline">{messages.Navigation.support}</a>
            </section>
          ))}
        </main>
      </noscript>
      <Suspense fallback={<RedirectFallback />}>
        <AuthActionRedirect waiting={{ uk: uk.AuthAction.entry.waiting, en: en.AuthAction.entry.waiting }} />
      </Suspense>
    </>
  );
}
