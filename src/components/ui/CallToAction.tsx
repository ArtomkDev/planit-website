"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ArrowRight } from "@phosphor-icons/react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { AccentRule } from "@/components/ui/AccentRule";
import { APP_URL } from "@/lib/site";

export const CallToAction = () => {
  const t = useTranslations("CTA");
  const reduceMotion = useReducedMotion();

  return (
    <section id="get-started" aria-labelledby="get-started-title" className="relative z-20 mx-auto w-full max-w-5xl px-6 py-20 md:py-24">
      <ScrollReveal>
        <div className="relative overflow-hidden rounded-[28px] border border-site-border bg-site-surface px-6 py-12 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_24px_70px_-48px_var(--site-surface-shadow)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_70px_-48px_var(--site-surface-shadow)] sm:px-12 md:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle,var(--site-border-strong)_1.2px,transparent_1.35px)] bg-[length:18px_18px] opacity-45 [mask-image:radial-gradient(ellipse_at_85%_50%,black_10%,transparent_72%)] dark:opacity-30"
          />
          <div className="relative z-10">
            <AccentRule className="mb-6" />
            <h2 id="get-started-title" className="max-w-2xl text-balance text-3xl font-black tracking-tight text-site-text sm:text-4xl md:text-5xl">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-md text-pretty text-base leading-7 text-site-muted sm:text-lg">
              {t("description")}
            </p>
            <motion.a
              href={APP_URL}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="group mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-[14px] bg-site-text px-6 py-3.5 font-bold text-site-bg transition-opacity hover:opacity-85"
            >
              {t("button")}
              <ArrowRight aria-hidden="true" weight="bold" className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-0.5" />
            </motion.a>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
