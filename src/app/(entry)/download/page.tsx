import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { Platforms } from "@/components/ui/Platforms";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";

export const metadata = {
  title: uk.Download.title,
  description: uk.Download.description,
  robots: { index: false, follow: true },
};

// The entry layout selects a language before paint. Keep all destinations usable without JS.
export default function DownloadEntry() {
  setRequestLocale("uk");
  return (
    <main className="bg-site-bg font-sans text-site-text">
      <NextIntlClientProvider locale="uk" messages={{ Platforms: uk.Platforms }}>
        <Platforms pageTitle={uk.Download.title} />
      </NextIntlClientProvider>
      <Link href="/en/download" lang="en" hrefLang="en" className="mx-auto flex min-h-11 w-fit items-center font-bold text-brand-strong underline">
        {en.Download.title}
      </Link>
    </main>
  );
}
