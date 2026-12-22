import Link from "next/link";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";

export const metadata = {
  title: uk.Navigation.status,
  description: uk.Status.description,
  robots: { index: false, follow: true },
};

export default function StatusEntry() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14 text-site-text">
      <h1 className="text-4xl font-black">{uk.Navigation.status}</h1>
      <div className="mt-6 flex flex-wrap gap-6">
        <Link className="inline-flex min-h-11 items-center underline" href="/uk/status" hrefLang="uk">{uk.Navigation.status}</Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/en/status" lang="en" hrefLang="en">{en.Navigation.status}</Link>
      </div>
    </main>
  );
}
