"use client";

import { useState, type CSSProperties } from "react";
import { ArrowDownRight, ArrowRight, DownloadSimple, FilePdf, FileText, Paperclip, Swap } from "@phosphor-icons/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { APP_URL } from "@/lib/site";
import { OrbitBrandLogo } from "./BrandIcons";
import { LessonCard } from "./LessonCard";
import { Ink, inkAt } from "@/components/motion/Ink";
import styles from "./HeroExamples.module.css";

const samples = [[
  { subjectIndex: 0, timeStart: "09:00", timeEnd: "10:30", displayRoom: "204" },
  { subjectIndex: 2, timeStart: "10:40", timeEnd: "12:10", displayRoom: "305" },
], [
  { subjectIndex: 1, timeStart: "11:00", timeEnd: "12:30", displayRoom: "112" },
  { subjectIndex: 4, timeStart: "12:40", timeEnd: "14:10", displayRoom: "208" },
]];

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

function ScheduleExample() {
  const t = useTranslations("Hero.examples");
  const locale = useLocale();
  const cards = useTranslations("DecorativeCards");
  const [sample, setSample] = useState(0);
  const Source = sample ? FilePdf : FileText;
  const lessons = samples[sample].map((entry, i) => ({
    ...entry,
    id: entry.timeStart,
    subjectName: cards.raw("subjects")[entry.subjectIndex],
    displayType: cards.raw("types")[i + sample],
    teacherName: cards.raw("teachers")[i + sample * 2],
  }));

  return (
    <>
      <div className={`ink-drop ${styles.paper}`} key={sample} data-pdf={sample === 1 || undefined}>
        {sample === 0 && <PaperMarks />}
        <Paperclip weight="bold" aria-hidden="true" size={39} className={`ink-drop ${styles.clip}`} style={inkAt(300)} />
        <div className="mb-1 flex items-center gap-2 font-extrabold">
          <Source aria-hidden="true" size={20} weight="duotone" />{t(sample ? "secondSource" : "source")}
        </div>
        {lessons.map((lesson, i) => (
          <div key={lesson.id} aria-hidden="true" className="flex items-center justify-between gap-2 border-t border-slate-300 py-1 text-xs font-medium">
            <span className="shrink-0 tabular-nums">{lesson.timeStart}–{lesson.timeEnd}</span>
            <span className="grow">
              <strong className={`ink-mark ${styles.marker}`} style={inkAt(340 + i * 170)}>{lesson.subjectName}</strong><br />
              <span className={styles.kind}>{lesson.displayType} · </span>{lesson.teacherName}
            </span>
            <span className={styles.room}>
              {lesson.displayRoom}
              <svg viewBox="0 0 60 36" fill="none"><Ink d="M45 5C27-1 5 5 4 18C3 31 25 35 42 31C58 27 60 11 43 6C35 3 26 4 19 7" at={620} total={520} /></svg>
            </span>
          </div>
        ))}
        <div className={`ink-pop ${styles.scanner}`} style={inkAt(440)} />
        <div aria-hidden="true" className={styles.pixels}>{pixels.map((style, i) => <i key={i} style={style} />)}</div>
        <svg aria-hidden="true" className={styles.sketch} viewBox="0 0 90 100" fill="none">
          <Ink d="M68 8C36 5 12 30 24 44C38 59 65 35 48 30C19 21 10 69 42 84L61 91M48 71L65 91L37 96" at={860} total={640} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className={styles.result}>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-1 text-sm font-bold">
          <span className="flex min-h-11 items-center font-extrabold">{t("draft")}</span>
          <button data-requires-script="" type="button" onClick={() => setSample(current => 1 - current)} className={`planit-press ${styles.again}`}>
            <Swap size={17} weight="bold" aria-hidden="true" />{t(sample ? "showPhoto" : "rescan")}
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {lessons.map(lesson => (
            <div key={lesson.id} className={styles.appear}>
              <LessonCard lesson={lesson} className="mb-0" />
            </div>
          ))}
        </div>
        <nav aria-label={t("label")} className={styles.more}>
          <Link href={`/${locale}/getting-started#scan`}>{t("how")}</Link>
          <a href="#week">{t("week")}<ArrowDownRight size={15} weight="bold" aria-hidden="true" /></a>
        </nav>
      </div>
    </>
  );
}

export function HeroExamples() {
  const hero = useTranslations("Hero");
  const nav = useTranslations("Navigation");
  const locale = useLocale();

  return (
    <div className="hero-layout grid grid-cols-[minmax(0,1fr)] items-center gap-y-3 pt-5 md:gap-x-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:py-10 md:[@media(max-height:700px)]:py-6 lg:gap-x-12 xl:gap-x-16">
      <span id="scan" className="absolute top-0" />
      <div className="hero-copy min-w-0 max-w-[640px] text-left">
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
        <p className="mt-4 max-w-[49ch] text-pretty text-base leading-[1.5] text-site-muted md:mt-6 md:text-lg lg:mt-7 lg:text-xl">
          {hero.rich("scan.description", {
            scan: text => <span className="hidden md:inline">{text}</span>,
            assistant: text => <a href="#assistant" className={styles.assistant}>{text}</a>,
          })}
        </p>
        <div data-hero-actions="" className="mt-4 flex gap-2 md:mt-5 lg:mt-7 lg:gap-3">
          <a href={APP_URL} className="planit-press inline-flex min-h-12 flex-auto items-center justify-center gap-2 rounded-[14px] bg-site-text px-2 py-3 text-sm max-[350px]:text-[13px] font-bold text-site-bg shadow-lg transition-transform motion-safe:hover:-translate-y-0.5 sm:flex-initial lg:px-5 lg:text-base">
            {hero("ctaPrimary")}<ArrowRight size={18} weight="bold" aria-hidden="true" />
          </a>
          <Link href={`/${locale}/download`} title={hero("ctaSecondary")} className="planit-press inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-[14px] border border-site-border-strong bg-site-surface px-3 py-3 text-sm font-bold text-site-text shadow-sm transition-colors hover:border-brand-strong sm:flex-initial lg:px-5 lg:text-base">
            <DownloadSimple size={18} weight="bold" aria-hidden="true" />
            <span className="max-[459px]:sr-only md:max-lg:sr-only">{hero("ctaSecondary")}</span>
          </Link>
        </div>
        <p className="mt-2.5 text-pretty text-[13px] font-medium leading-5 text-site-muted lg:text-sm">{hero("scan.note")}</p>
        <Link href={`/${locale}/orbit`} className={styles.orbit}>
          <OrbitBrandLogo className="size-8 shrink-0" />
          <strong>{nav("orbit")}</strong>
          <span>{hero("trial")}</span>
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </Link>
      </div>
      <div className="relative mx-auto w-full max-w-[460px] [container-type:inline-size]">
        <div id="hero-example" data-demo="scan" className={styles.stage}>
          <ScheduleExample />
        </div>
      </div>
    </div>
  );
}
