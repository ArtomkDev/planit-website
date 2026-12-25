import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthActionClient } from "@/components/auth/AuthActionClient";
import { ClientMessages } from "@/components/i18n/ClientMessages";
import { BlymLoader } from "@/components/ui/Loaders";
import styles from "@/components/auth/AuthAction.module.css";
import { SUPPORT_URL } from "@/lib/site";
import { PRIVATE_ROBOTS } from "@/lib/seo";

type AuthActionPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: AuthActionPageProps): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "AuthAction" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
    robots: PRIVATE_ROBOTS,
    // A private action page must not inherit the homepage canonical or hreflang cluster.
    alternates: {},
    openGraph: null,
    twitter: null,
  };
}

export default async function AuthActionPage({ params }: AuthActionPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "AuthAction" });

  const nav = await getTranslations("Navigation");
  return (
    <>
      <noscript>
        <section className="mx-auto max-w-xl px-6 py-16">
          <h1 className="mb-4 text-3xl font-bold">{t("metadata.title")}</h1>
          <p>{t("entry.noScript")}</p>
          <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center font-bold text-brand-strong underline">{nav("support")}</a>
        </section>
      </noscript>
      <Suspense
        fallback={
          <section data-requires-script className={styles.page} aria-live="polite" aria-busy="true">
            <div className={styles.card}>
              <div className={styles.content}>
                <BlymLoader className={styles.loader} />
                <div className={styles.view}>
                  <p className={styles.eyebrow}>{t("eyebrow")}</p>
                  <h1 className={styles.title}>{t("loading.generic")}</h1>
                  <p className={styles.description}>{t("loading.description")}</p>
                </div>
              </div>
            </div>
          </section>
        }
      >
        <ClientMessages locale={locale} namespaces={["AuthAction"]}>
          <AuthActionClient />
        </ClientMessages>
      </Suspense>
    </>
  );
}
