import type { Metadata } from "next";
import Link from "next/link";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";
import { SITE_URL } from "@/lib/site";
import { INDEXABLE_ROBOTS, localeAlternates, localeUrl } from "@/lib/seo";
import { WebsiteIdentity } from "@/components/metadata/WebsiteIdentity";
import { PixelMark } from "@/components/ui/PixelMark";

const title = "PlanItflow — офіційний сайт PlanIt, навчального планера";
const description = "PlanItflow (planitflow.com) — офіційний сайт PlanIt. Розклад занять, завдання й матеріали для студентів та школярів на iPhone, Android і в браузері.";
const image = { url: localeUrl("uk", "/opengraph-image"), width: 1200, height: 630, alt: "PlanIt: навчальний розклад, завдання й матеріали для iPhone, Android та вебверсії", type: "image/png" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "PlanIt",
  alternates: { canonical: `${SITE_URL}/`, languages: localeAlternates() },
  robots: INDEXABLE_ROBOTS,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  openGraph: { siteName: "PlanIt", title, description, url: `${SITE_URL}/`, type: "website", locale: "uk_UA", alternateLocale: "en_US", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

// The head redirects visitors before paint; crawlers stay here (see locale-redirect.ts).
// Real fallback content gives crawlers and browsers without JavaScript linked destinations.
export default function EntryPage() {
  return (
    <>
      <WebsiteIdentity />
      <main className="mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-6 py-12 font-sans text-site-text">
        <p className="mb-5 inline-flex items-center gap-3 text-sm font-bold text-brand-strong">
          <PixelMark />{uk.Entry.site}
        </p>
        <h1 className="page-title">{uk.Entry.heading}</h1>
        <p className="mt-5 text-lg leading-7 text-site-muted">{uk.Entry.description}</p>
        <p className="mt-2 text-lg leading-7 text-site-muted" lang="en">{en.Entry.description}</p>
        <nav aria-label={`${uk.Entry.choose} / ${en.Entry.choose}`} className="mt-7 grid gap-3 sm:grid-cols-2">
          <Link className="planit-press rounded-2xl bg-site-text px-6 py-4 text-center font-bold text-site-bg" href="/uk" hrefLang="uk">{uk.Entry.language}</Link>
          <Link className="planit-press rounded-2xl border border-site-border-strong bg-site-surface px-6 py-4 text-center font-bold" href="/en" hrefLang="en" lang="en">{en.Entry.language}</Link>
        </nav>
      </main>
    </>
  );
}
