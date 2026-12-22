import { ArrowUpRight, Pulse } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AccentRule } from "@/components/ui/AccentRule";
import { AndroidRobotLogo, AppleBrandLogo } from "@/components/ui/BrandIcons";
import versions from "@/content/store-versions.json";
import { createPageMetadata } from "@/lib/seo";
import { APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return createPageMetadata({ locale, path: "/updates", title: t("Navigation.updates"), description: t("Updates.description") });
}

export default async function UpdatesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const dates = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-14 md:py-20">
      <span className="mb-4 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-brand-strong">
        <AccentRule />{t("Navigation.productSection")}
      </span>
      <h1 className="text-4xl font-black tracking-tight md:text-5xl">{t("Navigation.updates")}</h1>
      <p className="mt-4 leading-7 text-site-muted">{t("Updates.intro")}</p>
      <ol className="mt-8">
        {versions.history.map(({ platform, version, date }) => {
          const key = platform + "_" + version.replaceAll(".", "_");
          const note = `Updates.notes.${key}`;
          const Logo = platform === "ios" ? AppleBrandLogo : AndroidRobotLogo;
          return (
            <li key={key} className="relative flex gap-4 pb-8 last:pb-0 sm:gap-6">
              <div aria-hidden="true" className="absolute top-12 bottom-0 left-6 w-px bg-site-border in-[li:last-child]:hidden" />
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-site-border bg-site-surface">
                <Logo className="size-6" />
              </span>
              <div className="min-w-0 grow">
                <div className="flex flex-col gap-x-4 gap-y-1 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-xl font-bold">{t(`Platforms.items.${platform}.title`)} {version}</h2>
                  <time className="text-sm font-medium text-site-muted" dateTime={date}>{dates.format(new Date(date))}</time>
                </div>
                {t.has(`${note}.title`) && <h3 className="mt-3 text-lg font-bold">{t(`${note}.title`)}</h3>}
                <p className="mt-1 leading-7 text-site-muted">{t.has(`${note}.body`) ? t(`${note}.body`) : t("Updates.more")}</p>
                <a href={platform === "ios" ? APP_STORE_URL : PLAY_MARKET_URL} target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-strong underline-offset-4 hover:underline">
                  {t(`Platforms.items.${platform}.button`)}<ArrowUpRight aria-hidden="true" weight="bold" size={18} />
                </a>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 border-t border-site-border pt-4">
        <Link href={`/${locale}/status`} className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-strong underline-offset-4 hover:underline">
          <Pulse aria-hidden="true" weight="bold" size={20} />{t("Navigation.status")}
        </Link>
      </div>
    </article>
  );
}
