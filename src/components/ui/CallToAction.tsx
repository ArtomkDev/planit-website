"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ShareNetwork } from "@phosphor-icons/react";
import { CharacterScene } from "./CharacterScene";
import { APP_URL, SITE_URL } from "@/lib/site";

export function CallToAction() {
  const t = useTranslations("CTA");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "copied" | "copy">("idle");
  const [manualLink, setManualLink] = useState("");

  async function share() {
    setStatus("idle");
    const hash = ["#scan", "#assistant", "#week", "#orbit-plan"].includes(location.hash) ? location.hash : "";
    const url = `${SITE_URL}/${locale}${hash}`;
    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setManualLink(url);
      setStatus("copy");
    }
  }

  return (
    <section id="get-started" aria-labelledby="get-started-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-10 md:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-site-border bg-site-surface md:grid-cols-[6fr_5fr]">
        <CharacterScene src="/images/characters/plum.svg" alt="" width={400} height={236}
          className="md:order-2 [&_img]:h-full [&_img]:object-cover" />
        <div className="self-center bg-[linear-gradient(var(--site-grid)_1px,transparent_1px),linear-gradient(90deg,var(--site-grid)_1px,transparent_1px)] bg-[size:44px_44px] p-6 sm:p-10 md:flex md:h-full md:flex-col md:justify-center lg:p-14">
        <h2 id="get-started-title" className="max-w-2xl text-balance text-3xl font-black tracking-tight md:text-5xl">{t("title")}</h2>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <a href={APP_URL} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[14px] bg-site-text px-5 py-3 font-bold text-site-bg hover:underline">
            {t("button")}<ArrowRight aria-hidden="true" weight="bold" size={20} />
          </a>
          <button data-requires-script="" type="button" onClick={share} className="inline-flex min-h-12 cursor-pointer items-center gap-2 font-bold hover:underline">
            <ShareNetwork size={21} aria-hidden="true" />{t("share")}
          </button>
        </div>
        <p role="status" className="mt-3 text-sm font-semibold empty:hidden">{status !== "idle" && t(status)}</p>
        {status === "copy" && <input readOnly aria-label={t("copy")} onFocus={event => event.target.select()} value={manualLink}
          className="mt-2 w-full max-w-md rounded-xl border border-site-border-strong bg-site-surface p-3" />}
        </div>
      </div>
    </section>
  );
}
