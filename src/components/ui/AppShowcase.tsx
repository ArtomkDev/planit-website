"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowRight, BellRinging } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { staggerContainer } from "@/lib/framer-variants";
import { ChoiceMarker } from "./ChoiceMarker";
import { BentoCard } from "./BentoCard";
import { AnimatedScheduleCode } from "./AnimatedScheduleCode";
import { Materials } from "./Materials";
import { inkAt } from "@/components/motion/Ink";
import styles from "./AppShowcase.module.css";

function PhoneExample() {
  const t = useTranslations("AppShowcase");
  const platforms = useTranslations("Platforms");
  const [minutes, setMinutes] = useState(30);
  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <h3 className="text-xl font-extrabold tracking-tight">{t("phone", { platforms: platforms("mobile") })}</h3>
      <div className="mx-auto w-full max-w-[320px] rounded-[28px] border-4 border-[#202032] bg-[radial-gradient(ellipse_at_80%_10%,#c84f81,transparent_58%),linear-gradient(135deg,#202449,#5542ac)] p-3 text-white shadow-xl">
        <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-black/70" />
        <div role="status" className="flex items-center justify-center gap-2 pb-3 text-3xl font-bold tabular-nums">
          <BellRinging className={styles.bell} key={minutes} size={21} weight="fill" aria-hidden="true" />
          <span className="sr-only">{t("alarm")}</span><span>08:<span className={styles.digits} key={minutes}>{60 - minutes}</span></span>
        </div>
        <div className="rounded-2xl bg-white/95 p-3 text-sm text-[#171724]">
          <p className="mb-1.5 text-xs font-bold text-slate-600">{t("preview.widgets.today")}</p>
          <div className="border-l-4 border-[#ca2359] pl-2">
            <p className="font-extrabold">{t("preview.widgets.subject")}</p>
            <p className="text-xs font-medium">09:00 – 10:30 · {t("room")}</p>
          </div>
        </div>
      </div>
      <div data-demo="reminder" data-requires-script="" role="group" aria-label={t("alarm")} className="grid grid-cols-3 gap-1.5">
        {[10, 20, 30].map(value => (
          <button key={value} type="button" className="relative isolate min-h-11 cursor-pointer rounded-xl bg-site-surface-muted text-sm font-bold hover:underline aria-pressed:text-brand-strong"
            aria-pressed={value === minutes} onClick={() => setMinutes(value)}>
            {value === minutes && <ChoiceMarker group="reminder" />}
            {t("before", { minutes: value })}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AppShowcase() {
  const t = useTranslations("AppShowcase");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const padding = "min-w-0 justify-between gap-4 p-5 md:p-5 xl:p-6";
  return (
    <section id="everyday" aria-labelledby="everyday-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-8 md:py-12">
      <h2 id="everyday-title" className="mb-6 text-balance text-3xl font-black tracking-tight md:text-5xl">{t("title")}</h2>
      <motion.div variants={staggerContainer} initial={reduceMotion ? false : "hidden"} whileInView="visible"
        viewport={{ once: true, amount: 0.08 }} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <BentoCard contentClassName={padding}>
          <PhoneExample />
        </BentoCard>
        <BentoCard contentClassName={padding}>
          <h3 className="text-xl font-extrabold tracking-tight">{t("share")}</h3>
          <div data-ink="" className={styles.chat}>
            <p className={`ink-rise ${styles.sender}`}>{t("preview.sharing.sender")}</p>
            <div className={`ink-rise ${styles.bubble}`} style={inkAt(120)}>
              <p className="mb-2">{t("preview.sharing.message")}</p>
              <AnimatedScheduleCode />
            </div>
            <p className={`ink-rise ${styles.reply}`} style={inkAt(900)}>{t("preview.sharing.reply")}</p>
          </div>
          <Link href={`/${locale}/getting-started#code`} className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-strong hover:underline">
            {t("how")}<ArrowRight aria-hidden="true" size={17} />
          </Link>
        </BentoCard>
        <BentoCard className="md:max-lg:col-span-2" contentClassName={`${padding} md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-x-8 md:max-lg:[&>div]:row-span-2`}>
          <h3 className="text-xl font-extrabold tracking-tight md:max-lg:self-end">{t("materials")}</h3>
          <Materials />
          <p className="text-pretty text-sm leading-6 text-site-muted">{t("sync")}</p>
        </BentoCard>
      </motion.div>
    </section>
  );
}
