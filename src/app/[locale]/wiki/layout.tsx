import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  getLegalDocumentData,
  getLegalDocumentLoadingPath,
  getLegalDocumentLocale,
  legalDocumentOrder,
  type LegalDocumentKind,
} from "@/content/legal-documents";
import {
  LegalWikiShell,
  type LegalWikiNavDocument,
} from "@/components/legal/LegalWikiShell";

export default async function LegalWikiLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tDoc = await getTranslations({
    locale,
    namespace: "LegalDocument",
  });
  const documentLocale = getLegalDocumentLocale(locale);

  const documents = Object.fromEntries(
    legalDocumentOrder.map((kind) => {
      const data = getLegalDocumentData(kind, locale);
      return [
        kind,
        {
          kind,
          navTitle: tDoc(`titles.${kind}`),
          navSummary: tDoc(`summaries.${kind}`),
          title: data.title,
          effectiveDateLabel: data.effectiveDateLabel,
          effectiveDate: data.effectiveDate,
          effectiveDateDisplay: data.effectiveDateDisplay,
          version: data.version,
          loadingPath: getLegalDocumentLoadingPath(kind, locale),
        } satisfies LegalWikiNavDocument,
      ];
    }),
  ) as Record<LegalDocumentKind, LegalWikiNavDocument>;

  return (
    <LegalWikiShell
      locale={locale}
      documentLocale={documentLocale}
      documents={documents}
      labels={{
        eyebrow: tDoc("eyebrow"),
        navigation: tDoc("navigation"),
        version: tDoc("version"),
        loading: tDoc("loading"),
        readingProgress: tDoc("readingProgress"),
        copySectionLink: tDoc("copySectionLink"),
        sectionLinkCopied: tDoc("sectionLinkCopied"),
        supportLabel: tDoc("supportLabel"),
        support: tDoc("support"),
        supportAction: tDoc("supportAction"),
      }}
    >
      {children}
    </LegalWikiShell>
  );
}
