import legalManifestJson from "../../public/content/legal/manifest.json";

export type LegalDocumentLocale = "en" | "uk";

export type LegalDocumentKind =
  | "privacy"
  | "cookies"
  | "terms"
  | "licenses"
  | "provider"
  | "delete";

export interface LegalDocumentMetadata {
  slug: LegalDocumentKind;
  title: string;
  navigationTitle: string;
  summary: string;
  effectiveDateLabel: string;
  effectiveDate: string;
  effectiveDateDisplay: string;
  version: string;
}

export interface LegalDocumentData extends LegalDocumentMetadata {
  assetPath: string;
  sha256: string;
  locale: LegalDocumentLocale;
}

export interface LegalManifestDocument {
  path?: string;
  loadingPath?: string;
  sha256?: string;
  loadingSha256?: string;
  version?: string;
  metadata?: LegalDocumentMetadata;
}

export interface LegalManifest {
  version?: string;
  documents?: Partial<Record<LegalDocumentKind, LegalManifestDocument>>;
  locales?: Partial<Record<LegalDocumentLocale, {
    documents?: Partial<Record<LegalDocumentKind, LegalManifestDocument>>;
  }>>;
}

export const legalDocumentOrder = [
  "privacy",
  "cookies",
  "terms",
  "licenses",
  "provider",
  "delete",
] as const satisfies ReadonlyArray<LegalDocumentKind>;

export function getLegalDocumentData(kind: LegalDocumentKind, locale: string): LegalDocumentData {
  if (locale !== "uk" && locale !== "en") throw new Error("Invalid legal locale");
  const assetPath = `/content/legal/${locale === "uk" ? "uk/" : ""}${kind}.mdx`;
  const entry = (legalManifestJson as LegalManifest).locales?.[locale]?.documents?.[kind];
  if (!entry?.sha256 || entry.path !== assetPath || entry.metadata?.slug !== kind) {
    throw new Error(`Invalid legal manifest entry for ${locale}/${kind}`);
  }
  return { ...entry.metadata, assetPath, locale, sha256: entry.sha256 };
}
