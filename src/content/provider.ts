import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { LegalDocumentLocale } from "./legal-documents";

// Keep personal identifiers out of Git, shared translations and the raw MDX assets.
export async function fillProviderDetails(source: string, locale: LegalDocumentLocale) {
  const path = join(process.cwd(), "src/content/provider.local.json");
  const details = JSON.parse(await readFile(path, "utf8"));
  const { entry, taxId, phone, email } = details;
  const residence = details[`residence_${locale}`];
  const fields: Record<string, string> = { entry, taxId, phone, email, residence };
  if (Object.values(fields).some(value => typeof value !== "string" || !value.trim() || /[<>"{}\r\n]/.test(value))
    || !/^\d{21}$/.test(entry) || !/^\d{10}$/.test(taxId)
    || !/^\+380\d{9}$/.test(phone.replaceAll(" ", "")) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error(`Invalid provider details for ${locale}`);
  }

  fields.phoneDigits = phone.replaceAll(" ", "");
  return source.replace(/\{provider\.([^}]+)\}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error(`Unknown provider field: ${key}`);
    return fields[key].replaceAll("&", "&amp;");
  });
}
