import { ChoiceStrip } from "@/components/ui/ChoiceStrip";
import { ArrowUpRight, DeviceMobile, Pulse } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PixelMark } from "@/components/ui/PixelMark";
import { AndroidRobotLogo } from "@/components/ui/BrandIcons";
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
    <article className="mx-auto w-full max-w-3xl px-6 py-8 md:py-14">
      <span className="mb-4 inline-flex items-center gap-3 text-base font-bold text-brand-strong">
        <PixelMark />{t("Navigation.productSection")}
      </span>
      <h1 className="page-title">{t("Navigation.updates")}</h1>
      <p className="mt-4 leading-7 text-site-muted">{t("Updates.intro")}</p>
      <ChoiceStrip
        name="releases"
        legend={t("Updates.choose")}
        controls="release-list"
        choices={[
          { value: "all", label: t("Updates.all") },
          { value: "ios", label: t("Platforms.items.ios.title") },
          { value: "android", label: t("Platforms.items.android.title") },
        ]}
      />
      <ol id="release-list" className="mt-6 grid gap-4">
        {versions.history.map(({ platform, version, date }) => {
          const key = platform + "_" + version.replaceAll(".", "_");
          const note = `Updates.notes.${key}`;
          const Icon = platform === "ios" ? DeviceMobile : AndroidRobotLogo;
          return (
            <li key={key} data-platform={platform} className="release" data-ink="">
              <PixelMark shape="plus" />
              <div className="rounded-3xl border border-site-border bg-site-surface p-5 pb-3 sm:p-6 sm:pb-4">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <h2 className="flex items-center gap-2.5 text-xl font-bold">
                    <Icon aria-hidden="true" className={`size-6 shrink-0 ${platform === "android" ? "text-brand-teal-strong" : ""}`} />
                    {t(`Platforms.items.${platform}.title`)} {version}
                  </h2>
                  <time className="text-sm font-medium text-site-muted" dateTime={date}>{dates.format(new Date(date))}</time>
                </div>
                {t.has(`${note}.title`) && <h3 className="mt-4 text-lg font-bold">{t(`${note}.title`)}</h3>}
                <p className="mt-1 leading-7 text-site-muted">{t.has(`${note}.body`) ? t(`${note}.body`) : t("Updates.more")}</p>
                <a href={platform === "ios" ? APP_STORE_URL : PLAY_MARKET_URL} target="_blank" rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-brand-strong underline-offset-4 hover:underline">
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
