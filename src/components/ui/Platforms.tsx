"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Browser, ArrowRight } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { staggerContainer } from "@/lib/framer-variants";
import { BentoCard } from "@/components/ui/BentoCard";
import { AndroidRobotLogo, AppleBrandLogo } from "@/components/ui/BrandIcons";
import { AccentRule } from "@/components/ui/AccentRule";

import { APP_URL, APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";

type Platform = "android" | "web" | "ios";
type Props = { pageTitle?: string; scenes?: Record<Platform, ReactNode>; children?: ReactNode };

export function Platforms({ pageTitle, scenes, children }: Props) {
  const t = useTranslations("Platforms");
  const reduceMotion = useReducedMotion();

  const platforms = [
    {
      id: "android" as const,
      title: t("items.android.title"),
      description: t("items.android.description"),
      buttonText: t("items.android.button"),
      statusText: t("items.android.status"),
      href: PLAY_MARKET_URL,
      openInNewTab: true,
      icon: <AndroidRobotLogo className="size-7 shrink-0" />,
      buttonIcon: <AndroidRobotLogo className="w-6 h-6" />,
      spotlightColor: "rgba(62, 247, 210, 0.15)",
      buttonBgColor: "bg-brand-teal",
      buttonHoverColor: "hover:ring-4 hover:ring-brand-teal/40 ring-offset-2 ring-offset-site-surface hover:shadow-[0_10px_40px_-10px_rgba(62,247,210,0.85)]",
      buttonTextColor: "text-zinc-950",
      iconColor: "text-brand-teal-strong",
    },
    {
      id: "web" as const,
      title: t("items.web.title"),
      description: t("items.web.description"),
      buttonText: t("items.web.button"),
      statusText: t("items.web.status"),
      href: APP_URL,
      openInNewTab: false,
      icon: <Browser className="size-7 shrink-0" weight="duotone" />,
      buttonIcon: <ArrowRight className="w-6 h-6" weight="bold" />,
      spotlightColor: "rgba(244, 91, 138, 0.15)",
      buttonBgColor: "bg-brand-pink",
      buttonHoverColor: "hover:ring-4 hover:ring-brand-pink/40 ring-offset-2 ring-offset-site-surface hover:shadow-[0_10px_40px_-10px_rgba(244,91,138,0.85)]",
      buttonTextColor: "text-zinc-950",
      iconColor: "text-brand-pink-strong",
    },
    {
      id: "ios" as const,
      title: t("items.ios.title"),
      description: t("items.ios.description"),
      buttonText: t("items.ios.button"),
      statusText: t("items.ios.status"),
      href: APP_STORE_URL,
      openInNewTab: true,
      icon: <AppleBrandLogo className="size-7 shrink-0" />,
      buttonIcon: <AppleBrandLogo className="w-6 h-6" />,
      spotlightColor: "rgba(161, 161, 170, 0.15)",
      buttonBgColor: "bg-site-text",
      buttonHoverColor: "hover:ring-4 hover:ring-site-text/25 ring-offset-2 ring-offset-site-surface",
      buttonTextColor: "text-site-bg",
      iconColor: "text-site-text",
    },
  ];

  if (!pageTitle) {
    return (
      <section id="platforms" aria-labelledby="platforms-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-8">
        <div className="grid items-center gap-5 rounded-3xl border border-site-border bg-site-surface p-5 md:p-8 xl:grid-cols-[1fr_auto]">
          <h2 id="platforms-title" className="text-balance text-3xl font-black tracking-tight md:text-4xl">{t("title")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {platforms.map(item => (
              <a key={item.href} href={item.href} target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl px-2 text-center text-sm font-bold transition-transform motion-safe:hover:-translate-y-1 sm:px-3 lg:px-5 lg:text-base ${!item.openInNewTab ? "max-sm:col-span-2 max-sm:row-start-2" : ""} ${item.buttonBgColor} ${item.buttonTextColor}`}>
                {item.buttonIcon}{item.buttonText}
              </a>
            ))}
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
            <AccentRule />
            {t("badge")}
          </span>
          <h1 className="page-title text-balance text-site-text">
            {pageTitle}
          </h1>
        </ScrollReveal>
        {children}
      </div>

      <motion.div
        variants={staggerContainer}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, margin: "50px" }}
        className="relative z-20 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 perspective-1000"
      >
        {platforms.map((item) => (
          <BentoCard
            key={item.title}
            spotlightColor={item.spotlightColor}
            contentClassName="p-5 md:p-6 xl:p-7"
          >
            {scenes?.[item.id]}
            <div className="pointer-events-none mt-5 mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-site-text">
                <span aria-hidden="true" className={item.iconColor}>{item.icon}</span>{item.title}
              </h2>
              <span className="text-sm font-semibold text-site-muted">{item.statusText}</span>
            </div>
            <p className="pointer-events-none mb-5 flex-grow text-base leading-6 text-site-muted">
              {item.description}
            </p>

            <div
              className="mt-auto pointer-events-auto relative z-50 transform-gpu"
              style={{ transform: "translateZ(30px)" }}
            >
              <motion.a
                href={item.href}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className={`group/btn relative flex min-h-12 w-full items-center justify-center rounded-2xl px-4 py-3 font-bold shadow-sm transition-shadow duration-200 ease-out ${item.buttonBgColor} ${item.buttonTextColor} ${item.buttonHoverColor}`}
              >
                <span className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 transition-opacity duration-300 group-hover/btn:opacity-100" />
                <span className="relative z-10 flex items-center justify-center gap-3 text-center">
                  {item.buttonIcon}
                  {item.buttonText}
                </span>
              </motion.a>
            </div>
          </BentoCard>
        ))}
      </motion.div>
    </section>
  );
}
