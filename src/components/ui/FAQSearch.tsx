"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { useRef, useState, type ReactNode } from "react";

function normalize(value: string) {
  return value.toLowerCase().replace(/['’ʼ]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// The native details stay in the initial HTML. Search the rendered copy so the
// browser doesn't need a second copy of every answer or an external service.
export function FAQSearch({ children, label, clear, empty, matches }: {
  children: ReactNode;
  label: string;
  clear: string;
  empty: string;
  matches: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [count, setCount] = useState<number | null>(null);

  function filter(value: string) {
    const terms = normalize(value).split(" ").filter(Boolean);
    let found = 0;
    list.current?.querySelectorAll("details").forEach(item => {
      const text = normalize(item.textContent || "");
      item.hidden = !terms.every(term => text.includes(term));
      if (!item.hidden) found++;
    });
    setCount(value ? found : null);
  }

  function reset() {
    if (!field.current) return;
    field.current.value = "";
    filter("");
    field.current.focus({ preventScroll: true });
  }

  return (
    <div className="mt-6 lg:mt-2">
      <div data-requires-script="" className="faq-search flex min-h-13 items-center gap-2 rounded-2xl border border-site-border-strong bg-site-surface pl-3 pr-1 text-site-muted focus-within:border-brand-strong">
        <MagnifyingGlass aria-hidden="true" size={20} className="shrink-0" />
        <input type="search" ref={field} aria-label={label} placeholder={label}
          aria-controls="faq-list" autoComplete="off"
          className="min-h-11 min-w-0 flex-1 text-base text-site-text placeholder:text-site-muted [&::-webkit-search-cancel-button]:hidden"
          onChange={event => filter(event.currentTarget.value)}
          onKeyDown={event => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              reset();
            }
          }} />
        {count !== null && <button type="button" aria-label={clear} onClick={reset} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-site-surface-muted">
          <X aria-hidden="true" weight="bold" size={18} />
        </button>}
      </div>
      <p role="status" className="mt-3 text-sm font-semibold text-site-muted empty:mt-0">
        {count === null ? "" : count ? matches.replace("{count}", String(count)) : empty}
      </p>
      <div ref={list} id="faq-list" data-filtering={count !== null || undefined} className="mt-4 divide-y divide-site-border border-y border-site-border">
        {children}
      </div>
    </div>
  );
}
