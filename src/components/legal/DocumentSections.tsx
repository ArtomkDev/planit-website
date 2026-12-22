"use client";

import { ArrowDown, ListBullets, MagnifyingGlass, X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

type Section = { id: string; label: string };

export function DocumentSections() {
  const t = useTranslations("LegalDocument");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [query, setQuery] = useState("");

  function open() {
    // Read only the rendered headings of this verified document. Never index form data.
    const nodes = document.querySelectorAll("#legal-main-content article > section[id]");
    setSections(Array.from(nodes, node => ({
      id: node.id,
      label: node.querySelector("h2")?.textContent?.trim() ?? "",
    })).filter(item => item.label));
    setQuery("");
    dialog.current?.showModal();
    input.current?.focus();
  }

  const matches = sections.filter(({ label }) => label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div data-requires-script="" className="sticky top-16 z-10 mb-3 bg-site-bg py-1">
      <button type="button" onClick={open} aria-haspopup="dialog"
        className="flex min-h-11 w-full items-center gap-2.5 rounded-2xl border border-site-border bg-site-surface px-4 text-sm font-bold hover:border-brand-strong">
        <ListBullets size={20} weight="bold" aria-hidden="true" className="text-brand-strong" />
        {t("sections")}
        <MagnifyingGlass aria-hidden="true" size={18} className="ml-auto text-site-muted" />
      </button>
      <dialog ref={dialog} aria-labelledby="sections-title"
        className="m-auto max-h-[84dvh] w-[min(32rem,calc(100%-2rem))] rounded-3xl border border-site-border bg-site-surface p-4 text-site-text shadow-2xl backdrop:bg-black/50 open:flex open:flex-col sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="sections-title" className="text-xl font-bold tracking-tight">{t("sections")}</h2>
          <button type="button" className="header-icon inline-flex shrink-0" aria-label={t("close")} onClick={() => dialog.current?.close()}>
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
        <input ref={input} type="search" value={query} onChange={event => setQuery(event.target.value)}
          aria-label={t("filter")} placeholder={t("filter")} autoComplete="off"
          className="mb-3 min-h-12 w-full shrink-0 rounded-xl border border-site-border-strong bg-site-surface-muted px-3 text-base" />
        <nav aria-label={t("sections")} className="min-h-0 overflow-y-auto overscroll-contain p-1">
          {matches.map(({ id, label }) => (
            <a key={id} href={`#${id}`} className="flex min-h-12 items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm font-semibold hover:bg-brand-soft"
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                dialog.current?.close();
                const section = document.getElementById(id);
                if (section) {
                  section.tabIndex = -1;
                  section.focus({ preventScroll: true });
                }
              }}>
              {label}<ArrowDown size={16} aria-hidden="true" className="shrink-0 text-brand-strong" />
            </a>
          ))}
        </nav>
        <p role="status" className="text-sm text-site-muted empty:hidden">{!matches.length && t("empty")}</p>
      </dialog>
    </div>
  );
}
