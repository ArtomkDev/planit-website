"use client";

import type { CSSProperties } from "react";
import { ArrowRight, DownloadSimple, FileText, Paperclip } from "@phosphor-icons/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { APP_URL } from "@/lib/site";
import { OrbitBrandLogo } from "./BrandIcons";
import { HeroPhone, slotTime, week } from "./HeroPhone";
import { StoreBadge } from "./StoreBadge";
import { Ink, inkAt } from "@/components/motion/Ink";
import styles from "./HeroExamples.module.css";

// Squares from the hero field lift off the sheet and land where the cards appear.
const pixels = [6, 13, 19, 27, 34, 40, 48, 55, 61, 69, 76, 82, 88, 94].map((left, i) => ({
  left: `${left}%`,
  top: `${18 + (i * 37) % 58}%`,
  "--drift": `${(i % 2 ? 1 : -1) * (6 + (i * 11) % 22)}px`,
  "--size": `${7 + (i * 5) % 8}px`,
  animationDelay: `${700 + (i * 53) % 420}ms`,
} as CSSProperties));

function PaperMarks() {
  return (
    <svg aria-hidden="true" className={styles.marks} viewBox="0 0 390 150" preserveAspectRatio="xMaxYMid slice" fill="none">
      <g stroke="#8a5a33" strokeLinecap="round">
        <path d="M296 141C262 121 268 72 305 61C347 49 383 82 373 119C366 145 334 157 306 146" strokeWidth="5" opacity=".13" />
        <path d="M301 137C275 119 277 80 309 68C345 57 374 85 366 117" strokeWidth="1.5" opacity=".2" />
        <path d="M262 128l1 1M254 137l.5 .5M383 60l1 1" strokeWidth="4" opacity=".16" />
      </g>
    </svg>
  );
}

// The photo of the schedule that the phone next to it already holds.
function PaperSheet() {
  const t = useTranslations("Hero.examples");
  const cards = useTranslations("DecorativeCards");

  return (
    <div data-snow="10" className={`ink-drop ${styles.paper}`}>
      <PaperMarks />
      <Paperclip data-snow-gap="" weight="bold" aria-hidden="true" size={39} className={`ink-drop ${styles.clip}`} style={inkAt(300)} />
      <div className="mb-1 flex items-center gap-2 font-extrabold">
        <FileText aria-hidden="true" size={20} weight="duotone" />{t("source")}
      </div>
      {week[0].map(([subject, , teacher, slot, room], i) => (
        <div key={slot} aria-hidden="true" className="flex items-center justify-between gap-2 border-t border-slate-300 py-1 text-xs font-medium">
          <span className="shrink-0 tabular-nums">{slotTime(slot).timeStart}</span>
          <span className="grow">
            <strong className={`ink-mark ${styles.marker}`} style={inkAt(340 + i * 170)}>{cards.raw("subjects")[subject]}</strong><br />
            {cards.raw("teachers")[teacher]}
          </span>
          <span className={styles.room}>
            {room}
            <svg viewBox="0 0 60 36" fill="none"><Ink d="M45 5C27-1 5 5 4 18C3 31 25 35 42 31C58 27 60 11 43 6C35 3 26 4 19 7" at={620} total={520} /></svg>
          </span>
        </div>
      ))}
      <div className={`ink-pop ${styles.scanner}`} style={inkAt(440)} />
      <div aria-hidden="true" className={styles.pixels}>{pixels.map((style, i) => <i key={i} style={style} />)}</div>
      <svg aria-hidden="true" className={styles.sketch} viewBox="0 0 90 100" fill="none">
        <Ink d="M8 6C2 34 14 62 38 60C58 58 56 34 40 38C22 43 34 78 78 72M62 58L80 72L64 88" at={860} total={640} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* People tap the photo too. Keyboards and screen readers already have the same link in the button above. */}
      <a href={APP_URL} tabIndex={-1} aria-hidden="true" className="absolute inset-0" />
    </div>
  );
}

export function HeroExamples() {
  const hero = useTranslations("Hero");
  const nav = useTranslations("Navigation");
  const locale = useLocale();

  return (
    <div className="hero-layout grid grid-cols-[minmax(0,1fr)] items-center gap-y-4 pt-4 md:gap-x-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:py-10 md:[@media(max-height:700px)]:py-6 lg:gap-x-12 xl:gap-x-16">
      <span id="scan" className="absolute top-0" />
      <div data-snow-shelter="" className="hero-copy min-w-0 max-w-[640px] text-left md:self-end [@media(max-height:500px)]:self-start">
        <div className={`taped ink-drop ${styles.note}`}>{hero("badge")}</div>
        <h1 className="text-[clamp(1.75rem,9vw,3.65rem)] font-black leading-[1.08] tracking-[-0.045em] text-site-text md:text-[clamp(2.1rem,4.55vw,3.85rem)]">
          <span className="block">{hero("scan.line1")}</span>
          <span className="relative isolate inline-block">
            <svg aria-hidden="true" viewBox="0 0 400 64" preserveAspectRatio="none" className={styles.highlight}>
              <path d="M4 21C96 12 246 15 392 9L396 27C268 30 128 33 9 41Z" pathLength="1" />
              <path d="M7 37C140 28 280 29 397 25L393 50C262 50 120 55 2 58Z" pathLength="1" />
            </svg>
            {hero("scan.line2")}
          </span>
        </h1>
        <p className="mt-3 max-w-[49ch] text-pretty text-base leading-[1.5] text-site-muted md:mt-6 md:text-lg lg:mt-7 lg:text-xl">
          {hero("scan.description")}
          <span className="max-md:hidden"> {hero.rich("scan.assistant", {
            assistant: text => <a href="#assistant" className={styles.assistant}>{text}</a>,
          })}</span>
        </p>
        <div data-hero-actions="" className="mt-4 flex flex-col gap-3.5 md:mt-5 lg:mt-7 lg:flex-row lg:gap-3">
          <a data-snow="9" href={APP_URL} className="planit-press inline-flex min-h-13 items-center justify-center gap-2 rounded-[14px] bg-site-text px-4 text-base font-bold text-site-bg shadow-lg transition-transform motion-safe:hover:-translate-y-0.5 lg:min-h-12 lg:px-5">
            {hero("ctaPrimary")}<ArrowRight size={18} weight="bold" aria-hidden="true" />
          </a>
          {/* A phone goes straight to its store. A computer gets the page with the QR code. */}
          {/* Together the badges are 6.4 times wider than tall, so on a phone they line up with the button above. */}
          <div className="@container flex flex-wrap justify-center gap-3.5 [--badge-height:clamp(2.5rem,(100cqw_-_0.875rem)/6.4,3.25rem)] lg:hidden">
            <StoreBadge platform="ios" />
            <StoreBadge platform="android" />
          </div>
          <Link href={`/${locale}/download`} className="planit-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-site-border-strong bg-site-surface px-5 font-bold text-site-text shadow-sm transition-colors hover:border-brand-strong max-lg:hidden">
            <DownloadSimple size={18} weight="bold" aria-hidden="true" />{hero("ctaSecondary")}
          </Link>
        </div>
        <p className="mt-3.5 text-pretty text-[13px] font-medium leading-5 text-site-muted lg:text-sm">{hero("scan.note")}</p>
      </div>
      <div className="relative mx-auto w-full max-w-[480px] [container-type:inline-size] md:col-start-2 md:row-span-2 md:row-start-1">
        <div id="hero-example" data-demo="scan" className={styles.stage}>
          <PaperSheet />
          <HeroPhone />
        </div>
      </div>
      <Link data-snow-shelter="" href={`/${locale}/orbit`} className={styles.orbit}>
        <OrbitBrandLogo className="size-8 shrink-0" />
        <strong>{nav("orbit")}</strong>
        <span>{hero("trial")}</span>
        <ArrowRight size={16} weight="bold" aria-hidden="true" />
      </Link>
    </div>
  );
}
