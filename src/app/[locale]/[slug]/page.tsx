import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalSupportArrow } from "@/components/legal/LegalIcons";
import { publishedPages } from "@/content/pages";
import { breadcrumbJsonLd, createPageMetadata, webPageJsonLd } from "@/lib/seo";
import { APP_STORE_ID, APP_URL } from "@/lib/site";
import { JsonLd } from "@/components/metadata/JsonLd";
import { AccentRule } from "@/components/ui/AccentRule";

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
  return { ...createPageMetadata({ locale, path: `/${slug}`, title: text.title, description: text.description }), itunes: { appId: APP_STORE_ID } };
}

export default async function ContentPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { page, text } = getPage(locale, slug);
  const tNav = await getTranslations({ locale, namespace: "Navigation" });
  const path = `/${slug}`;
  const schema = webPageJsonLd({ locale, path, name: text.title, description: text.description, dateModified: page.updatedAt });
  const breadcrumbs = breadcrumbJsonLd(locale, [{ name: text.title, path }]);
  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-14 md:py-20">
      <JsonLd data={schema} />
      <JsonLd data={breadcrumbs} />
      <Link href={`/${locale}`} className="mb-6 inline-flex min-h-11 items-center gap-3 text-[13px] font-bold uppercase tracking-[0.1em] text-site-muted transition-colors hover:text-site-text"><AccentRule />PlanIt</Link>
      <h1 className="text-balance text-4xl font-black leading-[1.08] tracking-[-0.04em] text-site-text md:text-5xl">{text.heading}</h1>
      <p className="mt-6 text-pretty text-lg leading-8 text-site-muted">{text.intro}</p>
      {text.sections.map((section, index) => (
        <section key={index} className="mt-12 border-t border-site-border pt-8" aria-labelledby={`section-${index + 1}`}>
          <h2 id={`section-${index + 1}`} className="text-2xl font-black tracking-tight text-site-text">{section.heading}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex} className="mt-4 text-pretty leading-8 text-site-muted">{paragraph}</p>)}
        </section>
      ))}
      <a href={APP_URL} className="group mt-12 inline-flex min-h-12 items-center justify-center gap-3 rounded-[14px] bg-site-text px-6 py-3.5 font-bold text-site-bg transition-opacity hover:opacity-85">
        {tNav("openApp")}
        <LegalSupportArrow className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-0.5" />
      </a>
    </article>
  );
}
