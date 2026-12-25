"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Ink } from "@/components/motion/Ink";
import origins from "@/lib/origins.json";

// The printed QR and the copied link must both work outside this browser, even in preview.
const downloadUrl = `${origins.origin}/download`;

export function DownloadLink({ children }: { children: ReactNode }) {
  const t = useTranslations("Download");
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setState("copied");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="hidden max-w-lg shrink-0 items-center gap-8 md:flex md:max-lg:mt-4 md:max-lg:max-w-xl xl:max-w-xl">
      {children}
      <div className="min-w-0">
        <svg aria-hidden="true" viewBox="0 0 84 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="-ml-5 mb-2 w-20 text-brand">
          <Ink d="M80 30C70 12 54 5 44 10C33 16 44 28 50 20C56 10 32 1 5 20M16 5L4 21L23 24" at={520} total={480} />
        </svg>
        <p className="text-pretty font-bold leading-6 text-site-text">{t("scan")}</p>
        <p className="mt-2 select-all text-sm text-site-muted [overflow-wrap:anywhere]">{downloadUrl}</p>
        <button type="button" onClick={copy} onBlur={() => setState("idle")}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-site-border bg-site-surface px-4 text-left text-sm font-bold text-brand-strong transition-colors hover:border-brand active:bg-brand-soft [@media(scripting:none)]:hidden">
          {state === "copied" ? <Check aria-hidden="true" size={18} weight="bold" /> : <Copy aria-hidden="true" size={18} weight="bold" />}
          <span aria-live="polite">{state === "copied" ? t("copied") : t("copy")}</span>
        </button>
        {state === "error" && <p role="status" className="mt-2 text-sm text-[var(--site-error)]">{t("copyError")}</p>}
      </div>
    </div>
  );
}
