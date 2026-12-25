import { OrbitPrice } from "@/components/ui/OrbitPrice";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { publishedPages, type SectionSketch } from "@/content/pages";
import { breadcrumbJsonLd, createPageMetadata, webPageJsonLd } from "@/lib/seo";
import { APP_URL } from "@/lib/site";
import { JsonLd } from "@/components/metadata/JsonLd";
import { GuideStart } from "@/components/ui/GuideStart";
import { GuideStep } from "@/components/ui/GuideStep";
import { CodeSketch, ScanSketch, SlotsSketch, WeeksSketch } from "@/components/ui/GuideSketches";
import { PhoneReminderScene } from "@/components/ui/DeviceScenes";
import { Materials } from "@/components/ui/Materials";
import { PixelMark } from "@/components/ui/PixelMark";

const sketches: Record<SectionSketch, ReactNode> = {
  code: <CodeSketch />,
  slots: <SlotsSketch />,
  materials: <Materials />,
  reminder: <PhoneReminderScene />,
  scan: <ScanSketch />,
  weeks: <WeeksSketch />,
};

export const dynamicParams = false;
export function generateStaticParams() { return publishedPages.map(page => ({ slug: page.slug })); }

function getPage(locale: string, slug: string) {
  const page = publishedPages.find(page => page.slug === slug);
  if (!page || (locale !== "uk" && locale !== "en")) notFound();
  return { page, text: page.locales[locale] };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const { text } = getPage(locale, slug);
  return createPageMetadata({ locale, path: `/${slug}`, title: text.title, description: text.description });
}

export default async function ContentPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const nav = await getTranslations("Navigation");
  const { page, text } = getPage(locale, slug);
  const guide = await getTranslations("Guide");
  const faq = await getTranslations("FAQ");
  const orbit = await getTranslations("Orbit");
  const path = `/${slug}`;
  const schema = webPageJsonLd({ locale, path, name: text.title, description: text.description, dateModified: page.updatedAt });
  const breadcrumbs = breadcrumbJsonLd(locale, [{ name: text.title, path }]);
  return (
    <article className="mx-auto w-full max-w-4xl px-6 py-8 md:py-14">
      <JsonLd data={schema} />
      <JsonLd data={breadcrumbs} />
      <Link href={`/${locale}`} className="mb-3 inline-flex min-h-11 items-center gap-3 text-sm font-bold text-brand-strong"><PixelMark />PlanIt</Link>
      <h1 className="page-title">{text.heading}</h1>
      <p className="mt-4 text-pretty leading-7 text-site-muted">{text.intro}</p>
      {slug === "getting-started" && <GuideStart />}
      {text.sections.map((section, index) => (
        <GuideStep key={index} id={section.action} titleId={`section-${index + 1}`} sketch={section.sketch && sketches[section.sketch]}>
          <h2 id={`section-${index + 1}`} className="text-2xl font-bold tracking-tight">{section.heading}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex} className="mt-3 leading-7 text-site-muted">{paragraph}</p>)}
          {section.action === "compare" ? <>
            <p className="mt-3 leading-7 text-site-muted">{guide("price")}</p>
            <div className="font-bold"><OrbitPrice fallback={orbit("price")} period={orbit("period")} /></div>
            <Link className="mt-2 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4" href={`/${locale}/orbit#compare`}>{faq("orbitLink")}</Link>
          </> : section.action && (
            <a href={APP_URL} className="mt-2 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">{guide(section.action === "scan" ? "scanAction" : section.action)}</a>
          )}
        </GuideStep>
      ))}
      <div className="mt-10 flex flex-wrap gap-3">
        <a href={APP_URL} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-site-text px-6 py-3 font-bold text-site-bg hover:opacity-85">{nav("openApp")}</a>
        <Link href={`/${locale}/download`} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-site-border-strong bg-site-surface px-6 py-3 font-bold hover:border-brand-strong">{nav("download")}</Link>
      </div>
      <nav aria-labelledby="more-guides" className="mt-12 border-t border-site-border pt-6">
        <h2 id="more-guides" className="text-xl font-bold tracking-tight">{guide("more")}</h2>
        <ul className="mt-2">
          {publishedPages.filter(other => other.slug !== slug).map(other => (
            <li key={other.slug}>
              <Link href={`/${locale}/${other.slug}`} className="inline-flex min-h-11 items-center py-1 font-bold text-brand-strong underline underline-offset-4">{getPage(locale, other.slug).text.title}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
