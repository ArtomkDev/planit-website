import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const legalDirectory = fileURLToPath(new URL("../public/content/legal/", import.meta.url));
const documents = ["privacy", "cookies", "terms", "licenses", "delete"];

function extractMetadata(source, slug) {
  const declaration = /^\s*export\s+const\s+legalMetadata\s*=\s*(?=\{)/.exec(source);

  if (!declaration) {
    throw new Error(`${slug}.mdx is missing export const legalMetadata.`);
  }

  const objectStart = declaration[0].length;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = objectStart; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
    } else if (character === "{") {
      depth += 1;
    } else if (character === "}") {
      depth -= 1;
      if (depth === 0) {
        const metadata = JSON.parse(source.slice(objectStart, index + 1));
        if (metadata.slug !== slug) {
          throw new Error(`${slug}.mdx legalMetadata.slug must be "${slug}".`);
        }
        return metadata;
      }
    }
  }

  throw new Error(`${slug}.mdx has an unclosed legalMetadata object.`);
}

const manifest = {
  version: "",
  documents: {},
  locales: {},
};

for (const locale of ["en", "uk"]) {
  const directory = locale === "en" ? legalDirectory : join(legalDirectory, locale);
  const localeDocuments = {};
  for (const slug of documents) {
    const filePath = join(directory, `${slug}.mdx`);
    const loadingPath = join(directory, `${slug}.loading.mdx`);
    const source = await readFile(filePath, "utf8");
    const loading = await readFile(loadingPath, "utf8");
    const metadata = extractMetadata(source, slug);
    const sha256 = createHash("sha256").update(source, "utf8").digest("hex");
    const loadingSha256 = createHash("sha256")
      .update(loading, "utf8")
      .digest("hex");

    const prefix = locale === "en" ? "/content/legal" : `/content/legal/${locale}`;
    localeDocuments[slug] = {
      path: `${prefix}/${slug}.mdx`,
      loadingPath: `${prefix}/${slug}.loading.mdx`,
      sha256,
      loadingSha256,
      title: metadata.title,
      version: metadata.version,
      metadata,
    };
  }
  manifest.locales[locale] = { documents: localeDocuments };
  if (locale === "en") manifest.documents = localeDocuments;
}

manifest.version = createHash("sha256")
  .update(JSON.stringify(manifest.locales), "utf8")
  .digest("hex")
  .slice(0, 16);

await writeFile(
  join(legalDirectory, "manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf8",
);

console.log(`Updated legal manifest ${manifest.version}`);
