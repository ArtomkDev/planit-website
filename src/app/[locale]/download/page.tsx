import { getTranslations, setRequestLocale } from "next-intl/server";
import { Platforms } from "@/components/ui/Platforms";
import { AndroidScene, BrowserScene, PhoneReminderScene } from "@/components/ui/DeviceScenes";
import { previewWeek } from "@/components/ui/preview-week";
import { ClientMessages } from "@/components/i18n/ClientMessages";
import { createPageMetadata } from "@/lib/seo";
import { DownloadLink } from "./DownloadLink";
import { ScheduleQr } from "./ScheduleQr";
import { DownloadRedirect } from "./DownloadRedirect";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Download" });
  return createPageMetadata({ locale, path: "/download", title: t("title"), description: t("description") });
}

export default async function DownloadPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Download");
  const weekday = await getTranslations("Hero.preview.days");
  return (
    <>
      <DownloadRedirect />
      <Platforms pageTitle={t("title")} scenes={{ android: <AndroidScene />, web: <BrowserScene />, ios: <PhoneReminderScene /> }}>
        <ClientMessages locale={locale} namespaces={["Download"]}>
          <DownloadLink>
            <ScheduleQr label={t("codeAlt")} weekdays={previewWeek.map(({ day }) => weekday(day))} />
          </DownloadLink>
        </ClientMessages>
      </Platforms>
    </>
  );
}
