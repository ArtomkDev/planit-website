"use client";

import Image from "next/image";
import { Check, Copy } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import siteConfig from "../../../../site.config.json";
import code from "./planit-download.png";

// The printed QR and the copied link must both work outside this browser, even in preview.
const downloadUrl = `${siteConfig.origin}/download`;

export function DownloadLink() {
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
    <div className="hidden max-w-md shrink-0 items-center gap-4 md:flex">
      <Image src={code} unoptimized alt={t("codeAlt")} width={148} height={148}
        className="shrink-0 rounded-2xl border border-site-border" />
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-6">{t("scan")}</p>
        <p className="mt-1 select-all text-sm text-site-muted [overflow-wrap:anywhere]">{downloadUrl}</p>
        <button type="button" onClick={copy} onBlur={() => setState("idle")}
          className="inline-flex min-h-11 items-center gap-2 text-left text-sm font-bold text-brand-strong hover:underline [@media(scripting:none)]:hidden">
          {state === "copied" ? <Check aria-hidden="true" size={18} weight="bold" /> : <Copy aria-hidden="true" size={18} weight="bold" />}
          <span role="status">{state === "copied" ? t("copied") : t("copy")}</span>
        </button>
        {state === "error" && <p role="status" className="text-sm text-(--site-error)">{t("copyError")}</p>}
      </div>
    </div>
  );
}
