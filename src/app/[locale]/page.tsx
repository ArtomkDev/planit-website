import { ClientMessages } from "@/components/i18n/ClientMessages";
import { ExampleTasksProvider } from "@/components/ui/ExampleTasks";
import { Hero } from "@/components/ui/Hero";
import { WhyPlanIt } from "@/components/ui/WhyPlanIt";
import { AppShowcase } from "@/components/ui/AppShowcase";
import { Platforms } from "@/components/ui/Platforms";
import { CallToAction } from "@/components/ui/CallToAction";
import { FeatureShowcase } from "@/components/features/FeatureShowcase";
import { FAQ, getFaqItems } from "@/components/ui/FAQ";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SITE_URL, APP_URL, APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";
import { localeUrl } from "@/lib/seo";
import { MarketingAnalytics } from "@/components/analytics/MarketingAnalytics";
import { WebsiteIdentity } from "@/components/metadata/WebsiteIdentity";
import { JsonLd } from "@/components/metadata/JsonLd";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("SEO.home");
  const orbit = await getTranslations("Orbit");
  const faqItems = await getFaqItems();
  const url = localeUrl(locale);
  const application = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#application`,
    name: "PlanIt",
    alternateName: "PlanItflow",
    description: t("description"),
    url,
    image: localeUrl(locale, "/opengraph-image"),
    operatingSystem: "Android, iOS, Web",
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Study planner",
    inLanguage: ["uk", "en"],
    installUrl: APP_URL,
    downloadUrl: [PLAY_MARKET_URL, APP_STORE_URL],
    sameAs: [PLAY_MARKET_URL, APP_STORE_URL],
    mainEntityOfPage: url,
    isAccessibleForFree: true,
    author: { "@type": "Person", name: "Artomk" },
    publisher: { "@type": "Person", name: "Artomk" },
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  };
  // Mirrors the visible FAQ section word for word.
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: locale,
    mainEntity: faqItems.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return (
    <div className="flex w-full flex-col overflow-x-clip">
      <JsonLd data={application} />
      <JsonLd data={faq} />
      <WebsiteIdentity />
      <MarketingAnalytics />
      <ClientMessages locale={locale} namespaces={["Hero", "Navigation", "DecorativeCards", "Features", "OrbitChat", "AppShowcase", "Platforms", "CTA"]}>
        <ExampleTasksProvider>
          <Hero />
          <div className="relative isolate flex w-full flex-col">
            <WhyPlanIt />
            <FeatureShowcase replies={{ free: orbit("freeAI"), orbit: orbit("orbitAI") }} />
            <AppShowcase />
            <Platforms />
            <FAQ items={faqItems} />
            <CallToAction />
          </div>
        </ExampleTasksProvider>
      </ClientMessages>
    </div>
  );
}
