import { parseFragment, serialize, type DefaultTreeAdapterMap } from "parse5";
import type { LegalDocumentData } from "@/content/legal-documents";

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
]);

type Element = DefaultTreeAdapterMap["element"];

function safeLink(href: string, locale: string) {
  const local = href.match(/^\.\/(privacy|terms|cookies|licenses|provider|delete)(?:\.html)?(#[\w-]+)?$/);
  if (local) return `/${locale}/wiki/${local[1]}${local[2] ?? ""}`;
  if (/^#[\w-]+$/.test(href)) return href;
  if (/^tel:\+380\d{9}$/.test(href)) return href;
  const url = new URL(href);
  if (url.protocol === "https:" || url.protocol === "mailto:") return url.href;
  throw new Error("Unsupported legal link");
}

function validate(element: Element, locale: string) {
  if (!allowedTags.has(element.tagName)) throw new Error(`Unexpected legal tag ${element.tagName}`);
  for (const attr of element.attrs) {
    const { name, value } = attr;
    if (name === "classname" && value.split(/\s+/).every(token => allowedClasses.has(token))) attr.name = "class";
    else if (name === "id" && /^[A-Za-z][\w:-]*$/.test(value)) continue;
    else if (name === "aria-label") continue;
    else if (name === "scope" && /^(col|row)$/.test(value)) continue;
    else if (element.tagName === "a" && name === "href") attr.value = safeLink(value, locale);
    else if (element.tagName === "a" && name === "target" && value === "_blank") continue;
    else if (element.tagName === "a" && name === "rel") attr.value = "noopener noreferrer";
    else throw new Error(`Unexpected legal attribute ${name}`);
  }
}

// Parse the static subset used by PlanIt documents. Never compile or evaluate MDX.
export function renderLegalHtml(source: string, document: LegalDocumentData, label: (number: number) => string, hint: string) {
  const prefix = /^\s*export const legalMetadata\s*=\s*\{[\s\S]*?\};/;
  if (!prefix.test(source)) throw new Error("Missing legal metadata");
  const body = parseFragment(source.replace(prefix, ""));
  let tables = 0;
  function visit(parent: Element | DefaultTreeAdapterMap["documentFragment"]) {
    for (const node of [...parent.childNodes]) {
      if (node.nodeName === "#text" && "value" in node) {
        node.value = node.value.replaceAll("{legalMetadata.summary}", document.summary);
        continue;
      }
      if (!("tagName" in node)) throw new Error("Invalid legal markup");
      validate(node, document.locale);
      if (node.attrs.some(attr => attr.name === "class" && attr.value === "table-scroll")) {
        const id = `table-hint-${++tables}`;
        node.attrs.push({ name: "tabindex", value: "0" }, { name: "role", value: "region" },
          { name: "aria-label", value: label(tables) }, { name: "aria-describedby", value: id });
        const helper = parseFragment(`<p id="${id}" class="table-hint"></p>`).childNodes[0] as Element;
        helper.childNodes.push({ nodeName: "#text", value: hint, parentNode: helper });
        helper.parentNode = parent;
        parent.childNodes.splice(parent.childNodes.indexOf(node), 0, helper);
      }
      visit(node);
    }
  }
  visit(body);
  return serialize(body);
}
