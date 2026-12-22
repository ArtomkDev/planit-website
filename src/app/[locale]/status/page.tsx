import Link from "next/link";
import { ArrowUpRight, ClockCounterClockwise, DeviceMobile, EnvelopeSimple, WifiHigh } from "@phosphor-icons/react/ssr";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClientMessages } from "@/components/i18n/ClientMessages";
import { AccentRule } from "@/components/ui/AccentRule";
import { AndroidRobotLogo, AppleBrandLogo } from "@/components/ui/BrandIcons";
import versions from "@/content/store-versions.json";
import { createPageMetadata } from "@/lib/seo";
import { APP_STORE_URL, PLAY_MARKET_URL, SUPPORT_URL } from "@/lib/site";
import { ServerMonitor } from "./ServerMonitor";
import { ConnectionCheck } from "./ConnectionCheck";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return createPageMetadata({ locale, path: "/status", title: t("Navigation.status"), description: t("Status.description") });
}

export default async function StatusPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const dates = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const stores = [
    { platform: "android", href: PLAY_MARKET_URL, Logo: AndroidRobotLogo },
    { platform: "ios", href: APP_STORE_URL, Logo: AppleBrandLogo },
  ] as const;

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-8 md:py-14">
      <span className="mb-4 inline-flex items-center gap-3 text-base font-bold text-brand-strong">
        <AccentRule />{t("Navigation.supportSection")}
      </span>
      <h1 className="page-title">{t("Navigation.status")}</h1>
      <nav aria-label={t("Navigation.status")} className="mt-5 flex flex-wrap gap-2">
        <a className="section-link [@media(scripting:none)]:hidden" href="#connection">
          <WifiHigh aria-hidden="true" className="text-brand-strong" weight="bold" size={18} />{t("Status.jumpConnection")}
        </a>
        <a className="section-link" href="#releases">
          <DeviceMobile aria-hidden="true" className="text-brand-strong" weight="bold" size={18} />{t("Status.jumpReleases")}
        </a>
      </nav>
      <ClientMessages locale={locale} namespaces={["Status", "Platforms"]}>
        <ServerMonitor />
        <h2 id="connection" className="mt-10 text-2xl font-bold tracking-tight [@media(scripting:none)]:hidden">{t("Status.device")}</h2>
        <p className="mt-2 text-sm leading-6 text-site-muted [@media(scripting:none)]:hidden">{t("Status.deviceScope")}</p>
        <ConnectionCheck />
      </ClientMessages>
      <h2 id="releases" className="mt-10 text-2xl font-bold tracking-tight">{t("Status.releases")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {stores.map(({ platform, href, Logo }) => {
          const release = versions.history.find(item => item.platform === platform && item.version === versions[platform]);
          const checked = versions.checkedOn[platform];
          return (
            <a key={platform} href={href} target="_blank" rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-site-border bg-site-surface p-5 transition-colors hover:border-brand-strong">
              <Logo className="size-7 shrink-0" />
              <span className="flex-1">
                <span className="block text-lg font-bold">{t(`Platforms.items.${platform}.title`)} {versions[platform]}</span>
                {release && <time className="block text-sm leading-6 text-site-muted" dateTime={release.date}>{t("Status.released", { date: dates.format(new Date(release.date)) })}</time>}
                <time className="block text-sm leading-6 text-site-muted" dateTime={checked}>{t("Status.verified", { date: dates.format(new Date(checked)) })}</time>
                <span className="text-sm font-medium text-site-muted group-hover:text-brand-strong">{t(`Platforms.items.${platform}.button`)}</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} weight="bold" className="shrink-0 text-brand-strong" />
            </a>
          );
        })}
      </div>
      <Link href={`/${locale}/updates`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-strong underline-offset-4 hover:underline">
        <ClockCounterClockwise weight="bold" size={18} aria-hidden="true" />{t("Navigation.updates")}
      </Link>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <p className="text-site-muted">{t("Status.help")}</p>
        <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-strong underline-offset-4 hover:underline">
          <EnvelopeSimple aria-hidden="true" weight="bold" size={18} />{t("Navigation.support")}
        </a>
      </div>
    </article>
  );
}
