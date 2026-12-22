import type { Metadata } from "next";
import { GlobalNotFoundClient } from "./global-not-found-client";
import "./globals.css";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 | PlanIt",
  description: uk.NotFound.title,
  openGraph: { images: [`${SITE_URL}/opengraph-image`] },
  twitter: { images: [`${SITE_URL}/opengraph-image`] },
};

export default function GlobalNotFound() {
  return (
    <html lang="uk" className="dark" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-site-bg font-sans text-site-text antialiased selection:bg-[#F45B8A]/25 dark:selection:bg-[#3EF7D2]/25"
      >
        <GlobalNotFoundClient messages={{
          uk: { Navigation: uk.Navigation, NotFound: uk.NotFound },
          en: { Navigation: en.Navigation, NotFound: en.NotFound },
        }} />
      </body>
    </html>
  );
}
