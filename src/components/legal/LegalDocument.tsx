import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  getLegalDocumentData,
  legalDocumentOrder,
  type LegalDocumentData,
  type LegalDocumentKind,
} from "@/content/legal-documents";
import { LegalCalendarIcon, LegalDocumentIcon, LegalSupportArrow } from "./LegalIcons";
import { DocumentSections } from "./DocumentSections";
import { LegalVersion } from "./LegalVersion";
import { fillProviderDetails } from "@/content/provider";
import { renderLegalHtml } from "./render-legal";
import { Ink } from "@/components/motion/Ink";
import { LinkLoader } from "@/components/ui/Loaders";
import styles from "./LegalDocument.module.css";
import { SUPPORT_URL } from "@/lib/site";
import { AccountDeletionPanel } from "./AccountDeletionPanel";

export type { LegalDocumentKind } from "@/content/legal-documents";

interface LegalDocumentProps {
  locale: string;
  kind: LegalDocumentKind;
}

async function verifiedDocument({ assetPath, sha256, slug, locale }: LegalDocumentData) {
  const source = await readFile(join(process.cwd(), "public", assetPath), "utf8");
  if (createHash("sha256").update(source).digest("hex") !== sha256) {
    throw new Error(`Legal document changed after verification: ${assetPath}`);
  }
  return slug === "provider" ? fillProviderDetails(source, locale) : source;
}

export async function LegalDocument({ locale, kind }: LegalDocumentProps) {
  setRequestLocale(locale);
  const tDoc = await getTranslations({
    locale,
    namespace: "LegalDocument",
  });
  const document = getLegalDocumentData(kind, locale);
  const source = await verifiedDocument(document);
  const html = renderLegalHtml(source, document, number => tDoc("tableLabel", { number }), tDoc("tableHint"));
  const documentLinks = legalDocumentOrder.map((documentKind) => {
    const isActive = kind === documentKind;
    return (
      <Link
        key={documentKind}
        prefetch={false}
        href={`/${locale}/wiki/${documentKind}`}
        aria-current={isActive ? "page" : undefined}
        className={`group relative flex min-h-11 w-full items-start gap-3 rounded-xl p-3 text-left transition-colors ${
          isActive ? "bg-site-text text-site-bg" : "text-site-muted hover:bg-site-surface-muted hover:text-site-text"
        }`}
      >
        <span aria-hidden="true" className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isActive ? "bg-site-bg/10" : "bg-site-surface-muted"
        }`}>
          <LinkLoader size={20}><LegalDocumentIcon kind={documentKind} className="h-5 w-5" weight="bold" /></LinkLoader>
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold leading-6">{tDoc(`titles.${documentKind}`)}</span>
          <span className={`mt-1 block text-sm leading-6 ${isActive ? "text-site-bg" : "text-site-muted"}`}>
            {tDoc(`summaries.${documentKind}`)}
          </span>
        </span>
      </Link>
    );
  });

  return (
    <div
      className={`${styles.wikiPage} relative isolate min-h-screen overflow-clip bg-site-bg`}
    >
      <a className={styles.skipLink} href="#legal-main-content">
        {tDoc("skipContent")}
      </a>

      <div
        aria-hidden
        className="squared-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-80"
      />

      <div className={styles.wikiLayout}>
        <aside className={styles.wikiSidebar}>
          <div className="rounded-3xl border border-site-border bg-site-surface p-2 shadow-[0_18px_60px_-42px_var(--site-surface-shadow)]">
            <div className="hidden px-3 pb-3 pt-2 lg:block">
              <p className="text-sm font-semibold text-site-muted">
                {tDoc("eyebrow")}
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-site-text">
                PlanIt Wiki
              </h2>
            </div>
            <nav aria-label={tDoc("navigation")} className="hidden gap-1 lg:grid">
              {documentLinks}
            </nav>
            <details data-document-navigation className="group lg:hidden">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-3 py-2 text-base font-bold text-site-text marker:content-none [&::-webkit-details-marker]:hidden">
                {tDoc("navigation")}
                <span aria-hidden="true" className="text-2xl font-normal text-brand-strong group-open:rotate-45">+</span>
              </summary>
              <nav aria-label={tDoc("navigation")} className="grid max-h-[60svh] gap-1 overflow-y-auto pt-2">
                {documentLinks}
              </nav>
            </details>
          </div>
        </aside>

        <div
          id="legal-main-content"
          tabIndex={-1}
          className={`${styles.wikiContent} min-w-0 scroll-mt-28`}
        >
          <header className={`${styles.cover} mb-3 p-5 sm:p-7 lg:p-8`}>
            {kind !== "delete" && <LegalDocumentIcon kind={kind} className={styles.coverIcon} weight="duotone" />}
            <h1 lang={document.locale} className="text-balance text-4xl font-black tracking-tight text-site-text sm:text-5xl lg:text-6xl">
              {document.title}
            </h1>
            {kind === "delete" && <AccountDeletionPanel locale={document.locale} />}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-start gap-2 rounded-xl border border-site-border bg-site-surface-muted px-3 py-2 text-sm leading-6 text-site-muted">
                <LegalCalendarIcon className="mt-1 h-4 w-4 shrink-0 text-brand-strong" />
                <span>
                  <strong lang={document.locale}>{document.effectiveDateLabel}</strong>{" "}
                  <time lang={document.locale} dateTime={document.effectiveDate}>
                    {document.effectiveDateDisplay}
                  </time>{" "}
                  &middot; {tDoc("version")} {document.version}
                </span>
              </span>
            </div>
            <LegalVersion kind={kind} locale={document.locale} sha256={document.sha256} />
          </header>
          <DocumentSections />
          <article lang={document.locale} className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />

          <div className={styles.support}>
            <div>
              <p className="text-balance text-2xl font-black tracking-tight text-site-text sm:text-3xl">{tDoc("support")}</p>
              <a href={SUPPORT_URL} className="group mt-5 inline-flex min-h-12 items-center gap-3 rounded-2xl bg-site-text px-5 py-3 font-bold text-site-bg hover:underline">
                {tDoc("supportAction")}
                <LegalSupportArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
            <svg aria-hidden="true" data-ink="" viewBox="0 0 220 150" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <g className={styles.letter}>
                <path fill="#fffdf7" stroke="#cfcbc0" d="M47 8l122-5 3 92-122 5z" />
                <Ink stroke="#3a55c9" strokeWidth="2.5" d="M64 24c9-5 14 4 23-1s15 3 24-1 13 2 20 0M65 38c12-4 19 3 31-1s18 2 27-1 14 2 26 0M65 52c8-4 15 3 24-1s13 2 19 0" at={760} total={900} />
              </g>
              <path fill="var(--brand)" d="M24 58l86 48 86-48v84H24z" />
              <path stroke="#222238" strokeOpacity=".45" strokeWidth="2" d="M24 142l64-48M196 142l-64-48M24 58l86 48 86-48" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
