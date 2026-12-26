"use client";

import type { ReactNode } from "react";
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
    iconColor: "text-site-text",
  },
  {
    id: "android",
    icon: <AndroidRobotLogo className="size-7 shrink-0" />,
    iconColor: "text-brand-teal-strong",
  },
  {
    id: "web",
    icon: <Browser className="size-7 shrink-0" weight="duotone" />,
    iconColor: "text-brand-pink-strong",
  },
] as const;

export function Platforms({ pageTitle, scenes, children }: Props) {
  const t = useTranslations("Platforms");

  if (!pageTitle) {
    return (
      <section id="platforms" aria-labelledby="platforms-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-8">
        <div className="border-y border-site-border-strong py-8 text-center lg:py-12">
          <h2 id="platforms-title" className="text-balance text-3xl font-black tracking-tight md:text-4xl">{t("title")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty leading-7 text-site-muted">{t("sync")}</p>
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
              className="planit-press flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-2 text-center text-sm font-bold text-zinc-950 max-sm:col-span-2 sm:px-3 lg:px-5 lg:text-base">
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
        {cards.map(({ id, icon, iconColor }) => (
          <BentoCard key={id} still contentClassName="p-5 md:p-6 xl:p-7">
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
              <a href={APP_URL}
                className="planit-press flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3 text-center font-bold text-zinc-950">
                {t("items.web.button")}<ArrowRight size={21} weight="bold" aria-hidden="true" />
              </a>
            ) : <StoreBadge platform={id} className="mx-auto [--badge-height:3.5rem]" />}
          </BentoCard>
        ))}
      </div>
    </section>
  );
}
