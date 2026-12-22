import { getTranslations, setRequestLocale } from "next-intl/server";
import { Platforms } from "@/components/ui/Platforms";
import { createPageMetadata } from "@/lib/seo";
import { DownloadLink } from "./DownloadLink";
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
  return (
    <>
      <DownloadRedirect />
      <Platforms pageTitle={t("title")}>
        <DownloadLink />
      </Platforms>
    </>
  );
}
