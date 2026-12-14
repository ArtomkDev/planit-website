"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { FloatingSchedule } from "@/components/ui/FloatingSchedule";
import { StoreBadge } from "@/components/ui/StoreBadge";
import { PixelDisplay } from "@/components/ui/PixelDisplay";
import { AccentRule } from "@/components/ui/AccentRule";

import { APP_URL } from "@/lib/site";

export function Hero() {
  const t = useTranslations("Hero");
  const reduceMotion = useReducedMotion();

  function handleHeroClick(event: MouseEvent<HTMLElement>) {
    if (
      reduceMotion ||
      (event.target instanceof Element &&
        event.target.closest("a, button, input, select, textarea, [role='button'], [data-floating-schedule]"))
    ) return;

    window.dispatchEvent(new CustomEvent("planit:pixel-pulse", {
      detail: { clientX: event.clientX, clientY: event.clientY },
    }));
  }

  return (
    <section id="top" onClick={handleHeroClick} className="relative -mt-16 flex min-h-svh items-center overflow-hidden bg-site-bg pt-16 transition-colors duration-500 lg:min-h-[min(52rem,100svh)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,var(--brand-soft),transparent_34%),linear-gradient(var(--site-grid)_1px,transparent_1px),linear-gradient(90deg,var(--site-grid)_1px,transparent_1px)] bg-[size:auto,44px_44px,44px_44px] opacity-65 dark:opacity-30" />
      <PixelDisplay />

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-6 pb-16 pt-24 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,.94fr)] lg:gap-20 lg:pb-20 lg:pt-28">
        <div className="hero-copy w-full min-w-0 max-w-[610px] text-left">
          <div className="mb-6">
            <span className="inline-flex max-w-full items-center gap-3 text-[13px] font-bold uppercase leading-relaxed tracking-[0.1em] text-site-muted">
              <AccentRule />
              {t("badge")}
            </span>
          </div>

          <h1 className="text-[clamp(2.5rem,6vw,3rem)] font-black leading-[1.08] tracking-[-0.04em] text-site-text sm:text-6xl md:text-7xl">
            <span className="block">{t("title1")}</span>
            <span className="block text-brand-strong dark:text-brand">
              {t("title2")}
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-pretty text-lg leading-8 text-site-muted">
            {t("description")}
          </p>

          <div className="mt-8 flex flex-col items-start justify-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <motion.a
              href={APP_URL}
              whileHover={reduceMotion ? undefined : { y: -3, scale: 1.025 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-site-text px-6 py-3.5 font-bold text-site-bg shadow-[0_12px_28px_-16px_var(--site-surface-shadow)] transition-shadow hover:shadow-[0_16px_34px_-18px_var(--site-surface-shadow)] sm:w-auto"
            >
              {t("ctaPrimary")}
              <ArrowRight size={19} weight="bold" aria-hidden="true" className="transition-transform motion-safe:group-hover:translate-x-0.5" />
            </motion.a>
            {/* Both official badges share one height, as Apple and Google require, and stay close to the 52px
                primary action: 48px, or less when the pair would not fit the row (6.36 covers the widest pair of
                aspect ratios plus the 12px gap). Below sm the leftover width is shared evenly between the edges and
                the gap; 12px keeps the quarter-height clear space both stores ask for. From sm the badges sit beside
                the primary action at 46px; the container query is switched off there so the pair keeps its width. */}
            <div className="@container flex w-full items-center justify-evenly gap-3 [--badge-h:min(3rem,calc((100cqw-0.75rem)/6.36))] sm:w-auto sm:[container-type:normal]">
              <StoreBadge store="appStore" className="h-auto w-[calc(var(--badge-h)*var(--badge-ratio))] sm:h-[46px] sm:w-auto" />
              <StoreBadge store="googlePlay" className="h-auto w-[calc(var(--badge-h)*var(--badge-ratio))] sm:h-[46px] sm:w-auto" />
            </div>
          </div>
        </div>

        <div data-floating-schedule className="w-full">
          <FloatingSchedule />
        </div>
      </div>
    </section>
  );
}
