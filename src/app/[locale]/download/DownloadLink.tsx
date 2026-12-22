"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import siteConfig from "../../../../site.config.json";
import styles from "./DownloadLink.module.css";

// The printed QR and the copied link must both work outside this browser, even in preview.
const downloadUrl = `${siteConfig.origin}/download`;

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
    <div className={`${styles.sheet} taped ink-drop hidden max-w-lg shrink-0 items-center gap-2 p-5 md:flex`}>
      {children}
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-6">{t("scan")}</p>
        <p className="mt-1 select-all text-sm [overflow-wrap:anywhere]">{downloadUrl}</p>
        <button type="button" onClick={copy} onBlur={() => setState("idle")}
          className="inline-flex min-h-11 items-center gap-2 text-left text-sm font-bold text-[#a82652] hover:underline [@media(scripting:none)]:hidden">
          {state === "copied" ? <Check aria-hidden="true" size={18} weight="bold" /> : <Copy aria-hidden="true" size={18} weight="bold" />}
          <span role="status">{state === "copied" ? t("copied") : t("copy")}</span>
        </button>
        {state === "error" && <p role="status" className="text-sm text-[#b91c1c]">{t("copyError")}</p>}
      </div>
    </div>
  );
}
