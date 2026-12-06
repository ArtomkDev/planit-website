import legalManifestJson from "../../public/content/legal/manifest.json";

export type LegalDocumentLocale = "en" | "uk";

export type LegalDocumentKind =
  | "privacy"
  | "cookies"
  | "terms"
  | "licenses"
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

export function getLegalDocumentLocale(locale: string): LegalDocumentLocale {
  return locale === "uk" ? "uk" : "en";
}

export function getLegalManifestDocument(kind: LegalDocumentKind, locale: string, manifest: LegalManifest | null) {
  const language = getLegalDocumentLocale(locale);
  return manifest?.locales?.[language]?.documents?.[kind] ??
    (language === "en" ? manifest?.documents?.[kind] : undefined);
}

export const legalDocumentOrder = [
  "privacy",
  "cookies",
  "terms",
  "licenses",
  "delete",
] as const satisfies ReadonlyArray<LegalDocumentKind>;

export function getLegalDocumentAssetPath(document: LegalDocumentKind, locale = "en") {
  const folder = getLegalDocumentLocale(locale) === "uk" ? "uk/" : "";
  return `/content/legal/${folder}${document}.mdx`;
}

export function getLegalDocumentLoadingPath(document: LegalDocumentKind, locale = "en") {
  const folder = getLegalDocumentLocale(locale) === "uk" ? "uk/" : "";
  return `/content/legal/${folder}${document}.loading.mdx`;
}

export function isLegalDocumentKind(value: string): value is LegalDocumentKind {
  return legalDocumentOrder.includes(value as LegalDocumentKind);
}

export const legalDocumentFallbackMetadata = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    navigationTitle: "Privacy Policy",
    summary: "Privacy at a glance",
    effectiveDateLabel: "Effective and last updated:",
    effectiveDate: "2026-11-07",
    effectiveDateDisplay: "November 7, 2026",
    version: "2.4",
  },
  cookies: {
    slug: "cookies",
    title: "Cookie & Similar Technologies Policy",
    navigationTitle: "Cookie Policy",
    summary: "Your choices at a glance",
    effectiveDateLabel: "Effective and last updated:",
    effectiveDate: "2026-11-07",
    effectiveDateDisplay: "November 7, 2026",
    version: "1.1",
  },
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    navigationTitle: "Terms & Conditions",
    summary: "Important summary",
    effectiveDateLabel: "Effective and last updated:",
    effectiveDate: "2026-08-30",
    effectiveDateDisplay: "August 30, 2026",
    version: "2.4",
  },
  licenses: {
    slug: "licenses",
    title: "Third-Party Software Notices",
    navigationTitle: "Third-Party Notices",
    summary: "Third-party software notices at a glance",
    effectiveDateLabel: "Effective and last updated:",
    effectiveDate: "2026-08-30",
    effectiveDateDisplay: "August 30, 2026",
    version: "1.2",
  },
  delete: {
    slug: "delete",
    title: "Account & Data Deletion",
    navigationTitle: "Account Deletion",
    summary: "Choose the path that matches your situation",
    effectiveDateLabel: "Effective and last updated:",
    effectiveDate: "2026-07-24",
    effectiveDateDisplay: "July 24, 2026",
    version: "2.2",
  },
} satisfies Record<LegalDocumentKind, LegalDocumentMetadata>;

export function getLegalDocumentData(kind: LegalDocumentKind, locale: string): LegalDocumentData {
  const entry = getLegalManifestDocument(kind, locale, legalManifestJson as LegalManifest);
  return {
    ...legalDocumentFallbackMetadata[kind],
    ...entry?.metadata,
    assetPath: entry?.path ?? getLegalDocumentAssetPath(kind, locale),
    locale: getLegalDocumentLocale(locale),
  };
}

const allowedTags = new Set([
  "a",
  "br",
  "caption",
  "code",
  "dd",
  "div",
  "dl",
  "dt",
  "h2",
  "h3",
  "li",
  "nav",
  "ol",
  "p",
  "section",
  "span",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);

const allowedClasses = new Set([
  "contents",
  "danger",
  "email-btn",
  "notice",
  "small",
  "steps",
  "summary",
  "table-scroll",
  "warning",
  "sk",
  "sk-f",
  "sk-h",
  "sk-i",
  "sk-l",
  "sk-m",
  "sk-s",
  "sk-t",
  "sk-x",
]);

const metadataKeys = [
  "slug",
  "title",
  "navigationTitle",
  "summary",
  "effectiveDateLabel",
  "effectiveDate",
  "effectiveDateDisplay",
  "version",
] as const satisfies ReadonlyArray<keyof LegalDocumentMetadata>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function extractMetadataBlock(source: string) {
  const declaration = /^\s*export\s+const\s+legalMetadata\s*=\s*(?=\{)/.exec(source);

  if (!declaration) {
    throw new Error("Missing legalMetadata export.");
  }

  const objectStart = declaration[0].length;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = objectStart; index < source.length; index += 1) {
    const character = source[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }

      continue;
    }

    if (character === '"') {
      inString = true;
      continue;
    }

    if (character === "{") {
      depth += 1;
      continue;
    }

    if (character === "}") {
      depth -= 1;

      if (depth === 0) {
        return {
          objectText: source.slice(objectStart, index + 1),
          bodyStart: index + 1,
        };
      }
    }
  }

  throw new Error("Unclosed legalMetadata object.");
}

function parseLegalMetadata(
  objectText: string,
  expectedKind: LegalDocumentKind,
) {
  const parsed: unknown = JSON.parse(objectText);

  if (!isRecord(parsed)) {
    throw new Error("legalMetadata must be an object.");
  }

  const values: Record<string, string> = {};

  for (const key of metadataKeys) {
    const value = parsed[key];

    if (typeof value !== "string") {
      throw new Error(`legalMetadata.${key} must be a string.`);
    }

    values[key] = value;
  }

  if (!isLegalDocumentKind(values.slug) || values.slug !== expectedKind) {
    throw new Error("legalMetadata.slug does not match this route.");
  }

  return {
    slug: values.slug,
    title: values.title,
    navigationTitle: values.navigationTitle,
    summary: values.summary,
    effectiveDateLabel: values.effectiveDateLabel,
    effectiveDate: values.effectiveDate,
    effectiveDateDisplay: values.effectiveDateDisplay,
    version: values.version,
  };
}

function replaceMetadataExpressions(
  body: string,
  metadata: LegalDocumentMetadata,
) {
  return body.replace(
    /\{legalMetadata\.([A-Za-z_$][\w$]*)\}/g,
    (expression, key: string) => {
      const value = metadata[key as keyof LegalDocumentMetadata];

      if (typeof value !== "string") {
        throw new Error(`Unsupported metadata expression: ${expression}`);
      }

      return escapeHtml(value);
    },
  );
}

const voidTags = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);
const tableScopes = new Set(["col", "colgroup", "row", "rowgroup"]);
const escapedAttributeCharacters = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };

function rewriteLegalHref(value: string, locale: LegalDocumentLocale) {
  const href = value.trim();
  const documentMatch = /^\.\/(privacy|cookies|terms|licenses|delete)(?:\.html)?(#[\w-]+)?$/.exec(href);
  if (documentMatch) {
    return "/" + locale + "/wiki/" + documentMatch[1] + (documentMatch[2] ?? "");
  }

  if (/[\s\u0000-\u001f\u007f\\]/.test(href)) return "";
  if (href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//"))) return href;
  if (!/^(?:https?:\/\/|mailto:)/i.test(href)) return "";

  try {
    return new URL(href).href;
  } catch {
    return "";
  }
}

function sanitizeLegalAttributes(
  tag: string,
  source: string,
  locale: LegalDocumentLocale,
  linkTargets: boolean,
) {
  const safe = new Map<string, string>();
  const attributes = /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g;

  for (const [, rawName, doubleQuoted, singleQuoted, unquoted] of source.matchAll(attributes)) {
    const value = (doubleQuoted ?? singleQuoted ?? unquoted ?? "")
      .replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, entity: keyof typeof escapedAttributeCharacters) =>
        escapedAttributeCharacters[entity],
      ).trim();
    const name = rawName.toLowerCase() === "classname" ? "class" : rawName.toLowerCase();
    if (safe.has(name)) continue;

    if (name === "class") {
      const classes = value.split(/\s+/).filter((className) => allowedClasses.has(className));
      if (classes.length) safe.set(name, classes.join(" "));
    } else if (name === "id" && /^[A-Za-z][\w:-]*$/.test(value)) {
      safe.set(name, value);
    } else if (tag === "nav" && name === "aria-label" && value) {
      safe.set(name, value);
    } else if (tag === "th" && name === "scope" && tableScopes.has(value)) {
      safe.set(name, value);
    } else if (tag === "a" && linkTargets) {
      if (name === "href") {
        const href = rewriteLegalHref(value, locale);
        if (href) safe.set(name, href);
      } else if (name === "target" && value === "_blank") {
        safe.set(name, "_blank");
      }
    }
  }

  if (safe.has("target")) safe.set("rel", "noopener noreferrer");
  return Array.from(safe, ([name, value]) => ' ' + name + '="' + escapeHtml(value) + '"').join("");
}

export function sanitizeLegalHtml(source: string, locale: string, linkTargets = true) {
  // Legal MDX bodies use HTML-shaped markup. Rebuild every tag and attribute
  // from the allowlist, without evaluating MDX or relying on a browser DOM.
  const tokens = /<!--[\s\S]*?(?:-->|$)|<\/?([a-z][\w:-]*)(?=[\s/>])((?:"[^"]*"|'[^']*'|[^<>"'])*)>|<![^>]*>/gi;
  const language = getLegalDocumentLocale(locale);
  const openTags: string[] = [];
  let discardedTag = "";
  let discardedDepth = 0;
  let previousEnd = 0;
  let html = "";

  for (const match of source.matchAll(tokens)) {
    const [token, rawTag, attributes] = match;
    if (!discardedTag) {
      html += source.slice(previousEnd, match.index).replaceAll("<", "&lt;");
    }
    previousEnd = match.index + token.length;
    if (!rawTag) continue;

    const tag = rawTag.toLowerCase();
    const closing = token.startsWith("</");
    const voidTag = voidTags.has(tag);
    const selfClosing = /\/\s*>$/.test(token);

    if (discardedTag) {
      if (tag === discardedTag) {
        if (closing) discardedDepth -= 1;
        else if (!selfClosing) discardedDepth += 1;
        if (discardedDepth === 0) discardedTag = "";
      }
    } else if (!allowedTags.has(tag)) {
      if (!closing && !voidTag && !selfClosing) {
        discardedTag = tag;
        discardedDepth = 1;
      }
    } else if (closing) {
      if (openTags.at(-1) === tag) {
        openTags.pop();
        html += "</" + tag + ">";
      }
    } else {
      const attributeSource = selfClosing ? attributes.replace(/\/\s*$/, "") : attributes;
      html += "<" + tag + sanitizeLegalAttributes(tag, attributeSource, language, linkTargets) + ">";
      if (!voidTag) {
        if (selfClosing) html += "</" + tag + ">";
        else openTags.push(tag);
      }
    }
  }

  if (!discardedTag) html += source.slice(previousEnd).replaceAll("<", "&lt;");
  for (const tag of openTags.reverse()) html += "</" + tag + ">";
  return html;
}

export function parseLegalDocument(source: string, kind: LegalDocumentKind, locale: string) {
  const { objectText, bodyStart } = extractMetadataBlock(source);
  const metadata = parseLegalMetadata(objectText, kind);
  const body = source.slice(bodyStart).replace(/^\s*;?\s*/, "").trim();
  const html = sanitizeLegalHtml(replaceMetadataExpressions(body, metadata), locale);
  if (!html.trim()) throw new Error("Missing legal document content.");

  return { html, metadata };
}
