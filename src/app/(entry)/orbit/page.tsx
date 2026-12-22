import Link from "next/link";
import uk from "@/i18n/locales/uk.json";
import en from "@/i18n/locales/en.json";

export const metadata = {
  title: uk.Navigation.orbit,
  description: uk.Orbit.description,
  robots: { index: false, follow: true },
};

export default function OrbitEntry() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14 text-site-text">
      <h1 className="text-4xl font-black">{uk.Navigation.orbit}</h1>
      <div className="mt-6 flex flex-wrap gap-6">
        <Link className="inline-flex min-h-11 items-center underline" href="/uk/orbit" hrefLang="uk">{uk.Orbit.title}</Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/en/orbit" lang="en" hrefLang="en">{en.Orbit.title}</Link>
      </div>
    </main>
  );
}
