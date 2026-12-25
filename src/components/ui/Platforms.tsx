"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Browser, DeviceMobile } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { BentoCard } from "@/components/ui/BentoCard";
import { AndroidRobotLogo } from "@/components/ui/BrandIcons";
import { PixelMark } from "@/components/ui/PixelMark";
import { StoreBadge } from "@/components/ui/StoreBadge";

import { APP_URL, APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";

type Platform = "android" | "web" | "ios";
type Props = { pageTitle?: string; scenes?: Record<Platform, ReactNode>; children?: ReactNode };

// Apple asks for its badge to come first.
const stores = [
  { id: "ios", href: APP_STORE_URL },
  { id: "android", href: PLAY_MARKET_URL },
] as const;

const cards = [
  {
    id: "ios",
    icon: <DeviceMobile className="size-7 shrink-0" weight="duotone" />,
    spotlightColor: "rgba(161, 161, 170, 0.15)",
    iconColor: "text-site-text",
  },
  {
    id: "android",
    icon: <AndroidRobotLogo className="size-7 shrink-0" />,
    spotlightColor: "rgba(62, 247, 210, 0.15)",
    iconColor: "text-brand-teal-strong",
  },
  {
    id: "web",
    icon: <Browser className="size-7 shrink-0" weight="duotone" />,
    spotlightColor: "rgba(244, 91, 138, 0.15)",
    iconColor: "text-brand-pink-strong",
  },
] as const;

export function Platforms({ pageTitle, scenes, children }: Props) {
  const t = useTranslations("Platforms");
  const reduceMotion = useReducedMotion();

  if (!pageTitle) {
    return (
      <section id="platforms" aria-labelledby="platforms-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-8">
        <div className="rounded-3xl border border-site-border bg-site-surface p-5 text-center md:p-8 lg:py-10">
          <h2 id="platforms-title" className="text-balance text-3xl font-black tracking-tight md:text-4xl">{t("title")}</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:mt-7 lg:flex lg:justify-center">
            {/* Below lg the first screen already has the badges, and Apple allows one App Store badge per layout. */}
            {stores.map(({ id, href }) => (
              <a key={id} href={href} target="_blank" rel="noopener noreferrer"
                className="planit-press flex min-h-14 items-center justify-center rounded-2xl border border-site-border-strong px-2 text-center text-sm font-bold hover:border-brand-strong lg:hidden">
                {t(`items.${id}.button`)}
              </a>
            ))}
            {stores.map(({ id }) => <StoreBadge key={id} platform={id} className="[--badge-height:3.5rem] max-lg:hidden" />)}
            <a href={APP_URL}
              className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand-pink px-2 text-center text-sm font-bold text-zinc-950 transition-transform motion-safe:hover:-translate-y-1 max-sm:col-span-2 sm:px-3 lg:px-5 lg:text-base">
              <ArrowRight className="w-6 h-6" weight="bold" />{t("items.web.button")}
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="platforms" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-8 md:py-12">
      <div className="relative z-20 mb-6 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <ScrollReveal className="flex max-w-3xl flex-col items-start text-left">
          <span className="mb-4 inline-flex items-center gap-3 text-base font-bold text-brand-strong">
            <PixelMark />
            {t("badge")}
          </span>
          <h1 className="page-title text-balance text-site-text">
            {pageTitle}
          </h1>
        </ScrollReveal>
        {children}
      </div>

      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {cards.map(({ id, icon, iconColor, spotlightColor }) => (
          <BentoCard key={id} still spotlightColor={spotlightColor} contentClassName="p-5 md:p-6 xl:p-7">
            {scenes?.[id]}
            <div className="pointer-events-none mt-5 mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-site-text">
                <span aria-hidden="true" className={iconColor}>{icon}</span>{t(`items.${id}.title`)}
              </h2>
              <span className="text-sm font-semibold text-site-muted">{t(`items.${id}.status`)}</span>
            </div>
            <p className="pointer-events-none mb-5 flex-grow text-base leading-6 text-site-muted">
              {t(`items.${id}.description`)}
            </p>
            {id === "web" ? (
              <motion.a
                href={APP_URL}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="group/btn relative flex min-h-14 w-full items-center justify-center rounded-2xl bg-brand-pink px-4 py-3 font-bold text-zinc-950 shadow-sm ring-offset-2 ring-offset-site-surface transition-shadow duration-200 ease-out hover:shadow-[0_10px_40px_-10px_rgba(244,91,138,0.85)] hover:ring-4 hover:ring-brand-pink/40"
              >
                <span className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 transition-opacity duration-300 group-hover/btn:opacity-100" />
                <span className="relative z-10 flex items-center justify-center gap-3 text-center">
                  <ArrowRight className="w-6 h-6" weight="bold" />{t("items.web.button")}
                </span>
              </motion.a>
            ) : <StoreBadge platform={id} className="mx-auto [--badge-height:3.5rem]" />}
          </BentoCard>
        ))}
      </div>
    </section>
  );
}
