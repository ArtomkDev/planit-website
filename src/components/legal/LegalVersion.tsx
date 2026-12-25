"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { StarsLoader } from "@/components/ui/Loaders";
import type { LegalDocumentKind, LegalDocumentLocale, LegalManifest } from "@/content/legal-documents";

export function LegalVersion({ locale, kind, sha256 }: {
  locale: LegalDocumentLocale;
  kind: LegalDocumentKind;
  sha256: string;
}) {
  const t = useTranslations("LegalDocument");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"checking" | "failed" | "retrying" | "new" | "current">("checking");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    let active = true;
    async function check() {
      const response = await fetch("/content/legal/manifest.json", { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("Manifest unavailable");
      const manifest: LegalManifest = await response.json();
      const current = manifest.locales?.[locale]?.documents?.[kind]?.sha256;
      if (!current || !/^[a-f0-9]{64}$/.test(current)) throw new Error("Invalid manifest");
      if (active) setState(current === sha256 ? "current" : "new");
    }
    void check().catch(() => { if (active) setState("failed"); }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [attempt, kind, locale, sha256]);

  if (state === "current" || state === "checking") return null;
  const retrying = state === "retrying";
  return (
    <div role="status" aria-busy={retrying} className="mt-4 text-sm text-site-muted">
      <p key={state}>{t(state === "new" ? "newVersion" : "loadError")}</p>
      <button type="button" disabled={retrying} className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-strong underline underline-offset-4" onClick={() => {
        if (state === "new") window.location.reload();
        else {
          setState("retrying");
          setAttempt(previous => previous + 1);
        }
      }}>
        {t(state === "new" ? "refresh" : "retry")}
        {retrying && <StarsLoader size={20} />}
      </button>
    </div>
  );
}
