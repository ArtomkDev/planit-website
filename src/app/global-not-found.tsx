import type { Metadata } from "next";
import { GlobalNotFoundClient } from "./global-not-found-client";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { themeInitializationScript } from "@/lib/theme-script";
import enMessages from "@/i18n/locales/en.json";
import ukMessages from "@/i18n/locales/uk.json";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 | PlanIt",
  description: "This page could not be found in PlanIt.",
  robots: { index: false, follow: false },
  openGraph: { images: [`${SITE_URL}/opengraph-image`] },
  twitter: { images: [`${SITE_URL}/opengraph-image`] },
};

export default function GlobalNotFound() {
  return (
    <html lang="uk" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-site-bg font-sans text-site-text antialiased selection:bg-[#F45B8A]/25 dark:selection:bg-[#3EF7D2]/25"
      >
        <GlobalNotFoundClient navigationMessages={{
          uk: ukMessages.Navigation,
          en: enMessages.Navigation,
        }} />
      </body>
    </html>
  );
}
