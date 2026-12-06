import { getTranslations, setRequestLocale } from "next-intl/server";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import {
  getLegalDocumentAssetPath,
  getLegalDocumentLocale,
  getLegalManifestDocument,
  parseLegalDocument,
  type LegalManifest,
  type LegalDocumentKind,
} from "@/content/legal-documents";
import legalManifestJson from "../../../public/content/legal/manifest.json";
import { AccountDeletionPanel } from "./AccountDeletionPanel";
import { LegalCalendarIcon, LegalDocumentIcon } from "./LegalIcons";
import styles from "./LegalDocument.module.css";

export type { LegalDocumentKind } from "@/content/legal-documents";

interface LegalDocumentProps {
  locale: string;
  kind: LegalDocumentKind;
}

const legalManifest = legalManifestJson as LegalManifest;
const parsedDocumentCache = new Map<
  string,
  { mtimeMs: number; result: ReturnType<typeof parseLegalDocument> }
>();

async function readLegalDocument(kind: LegalDocumentKind, locale: string) {
  const assetPath = getLegalDocumentAssetPath(kind, locale);
  const entry = getLegalManifestDocument(kind, locale, legalManifest);
  if (entry?.path !== assetPath || !entry.sha256) {
    throw new Error(`Missing legal manifest entry for ${locale}/${kind}.`);
  }

  const filePath = resolve(process.cwd(), "public", `.${assetPath}`);
  const fileStats = await stat(filePath);
  const cacheKey = `${locale}:${kind}:${entry.sha256.toLowerCase()}`;
  const cached = parsedDocumentCache.get(cacheKey);
  if (cached && cached.mtimeMs === fileStats.mtimeMs) {
    return cached.result;
  }

  const source = await readFile(filePath);
  const sha256 = createHash("sha256").update(source).digest("hex");
  if (sha256 !== entry.sha256.toLowerCase()) {
    throw new Error(`Legal document hash mismatch for ${locale}/${kind}.`);
  }

  const result = parseLegalDocument(source.toString("utf8"), kind, locale);
  parsedDocumentCache.set(cacheKey, { mtimeMs: fileStats.mtimeMs, result });
  return result;
}

export async function LegalDocument({ locale, kind }: LegalDocumentProps) {
  setRequestLocale(locale);
  const tDoc = await getTranslations({
    locale,
    namespace: "LegalDocument",
  });
  const documentLocale = getLegalDocumentLocale(locale);
  const { html, metadata } = await readLegalDocument(kind, locale);

  return (
    <>
      <header className="mb-6 rounded-[8px] border border-site-border bg-site-surface/86 p-5 shadow-[0_20px_70px_-48px_var(--site-surface-shadow)] backdrop-blur-xl sm:p-7 lg:p-8">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[6px] border border-site-border bg-site-surface-muted text-site-muted shadow-[0_18px_46px_-38px_var(--site-surface-shadow)]">
          <LegalDocumentIcon kind={kind} className="h-7 w-7" weight="duotone" />
        </div>
        <h1
          lang={documentLocale}
          className="text-balance text-4xl font-black tracking-tight text-site-text sm:text-5xl lg:text-6xl"
        >
          {metadata.title}
        </h1>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-start gap-2 rounded-[6px] border border-site-border bg-site-surface-muted px-3 py-2 text-sm leading-6 text-site-muted">
            <LegalCalendarIcon className="mt-1 h-4 w-4 shrink-0 text-site-muted" />
            <span>
              <strong lang={documentLocale}>{metadata.effectiveDateLabel}</strong>{" "}
              <time lang={documentLocale} dateTime={metadata.effectiveDate}>
                {metadata.effectiveDateDisplay}
              </time>{" "}
              &middot; {tDoc("version")} {metadata.version}
            </span>
          </span>
        </div>
      </header>

      {kind === "delete" ? <AccountDeletionPanel locale={locale} /> : null}

      <article
        lang={documentLocale}
        className={styles.prose}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
