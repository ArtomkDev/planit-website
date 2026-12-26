"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight, DownloadSimple, FileText, Paperclip } from "@phosphor-icons/react";
import { IntentLink } from "./IntentLink";
import { LinkLoader } from "./Loaders";
import { useLocale, useTranslations } from "next-intl";
import { APP_URL } from "@/lib/site";
import { OrbitBrandLogo } from "./BrandIcons";
import { addDays } from "@/lib/demo-schedule";
import { useScheduleDay } from "./useScheduleDay";
import { resolveLessonAppearance } from "./LessonCard";
import { HeroPhone, type ScheduleDay } from "./HeroPhone";
import { StoreBadge } from "./StoreBadge";
import { Ink, inkAt } from "@/components/motion/Ink";
import styles from "./HeroExamples.module.css";

// Measure the two real rows once. The paper sits above the phone on small
// screens and beside it on wide ones, so a fixed travel distance misses the cards.
function useScan(ready: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = stage.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!ready || !root || reduced.matches) return;
    const animations: Animation[] = [];
    const events = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const beam = root.querySelector<HTMLElement>("[data-scan-line]");
      const targets = root.querySelectorAll('[role="button"]');
      const labels = root.querySelectorAll("[data-scan-source]");
      if (!beam || !targets.length || targets.length !== labels.length) return events.abort();

      const frame = root.getBoundingClientRect();
      const rows = [...labels].map((label, index) => ({
        from: label.getBoundingClientRect(),
        to: targets[index].getBoundingClientRect(),
      }));
      animations.push(beam.animate([
        { opacity: 0, transform: "translateY(0)" },
        { opacity: 1, offset: .18 },
        { opacity: 1, offset: .8 },
        { opacity: 0, transform: "translateY(440%)" },
      ], { delay: 280, duration: 560, easing: "ease-in-out" }));

      root.querySelectorAll<HTMLElement>("[data-transfer]").forEach((strip, i) => {
        const { from, to } = rows[i];
        const at = (box: DOMRect, height: number) =>
          `translate(${box.x - frame.x}px, ${box.y + box.height / 2 - frame.y - 5}px) scale(${box.width / 100}, ${height / 10})`;
        animations.push(strip.animate([
          { transform: at(from, 10), opacity: 0 },
          { opacity: .62, offset: .22 },
          { transform: at(to, 10), opacity: .32, offset: .72 },
          { transform: at(to, to.height), opacity: 0 },
        ], { delay: 495 + i * 120, duration: 560, easing: "cubic-bezier(.45,0,.18,1)" }));
      });
      void Promise.allSettled(animations.map(a => a.finished)).then(() => events.abort());
    }, { threshold: .2 });
    observer.observe(root);
    // No movement under the visitor's finger or across an orientation change.
    const cancel = () => {
      events.abort();
      observer.disconnect();
      animations.forEach(animation => animation.cancel());
    };
    const options = { signal: events.signal };
    root.addEventListener("pointerdown", cancel, options);
    root.addEventListener("keydown", cancel, options);
    window.addEventListener("resize", cancel, options);
    reduced.addEventListener("change", cancel, options);
    document.addEventListener("visibilitychange", cancel, options);
    return cancel;
  }, [ready]);
  return stage;
}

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

function PaperSheet({ lessons, weekday }: Pick<ScheduleDay, "lessons" | "weekday">) {
  const t = useTranslations("Hero");
  return (
    <div data-snow="10" className={styles.paper} aria-hidden="true">
      <PaperMarks />
      <Paperclip data-snow-gap="" weight="bold" aria-hidden="true" size={39} className={`ink-drop ${styles.clip}`} style={inkAt(300)} />
      <div className="mb-1 flex items-center gap-2 font-extrabold">
        <FileText aria-hidden="true" size={20} weight="duotone" />{t("examples.source", { day: weekday })}
      </div>
      {lessons.map((lesson, i) => (
        <div key={i} className={styles.row}>
          <span className="tabular-nums">{lesson.timeStart}</span>
          <span>
            <strong data-scan-source="" className={`ink-mark ${styles.marker}`} style={{
              ...inkAt(340 + i * 170),
              "--subject": resolveLessonAppearance(lesson).gradientColors[1],
            } as CSSProperties}>{lesson.subjectName}</strong>
            <span className={styles.teacher}>{lesson.teacherName}</span>
          </span>
          <span className={styles.room}>
            {lesson.displayRoom}
            <svg viewBox="0 0 60 36" fill="none"><Ink d="M45 5C27-1 5 5 4 18C3 31 25 35 42 31C58 27 60 11 43 6C35 3 26 4 19 7" at={620} total={520} /></svg>
          </span>
        </div>
      ))}
      {!lessons.length && <p className={styles.free}>{t("preview.emptyTitle")}</p>}
      <div className={`ink-pop ${styles.scanner}`} style={inkAt(440)} />
      <div data-scan-line="" className={styles.beam} />
      <svg aria-hidden="true" className={styles.sketch} viewBox="0 0 90 100" fill="none">
        <Ink d="M8 6C2 34 14 62 38 60C58 58 56 34 40 38C22 43 34 78 78 72M62 58L80 72L64 88" at={860} total={640} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* People tap the photo too. Keyboards and screen readers already have the same link in the button above. */}
      <a href={APP_URL} tabIndex={-1} aria-hidden="true" className="absolute inset-0" />
    </div>
  );
}

function ScheduleExample() {
  const t = useTranslations("Hero.phone");
  const { clock, date, selected, choose, automatic, day, week, lessons, pause, breakEnd } = useScheduleDay();
  const stage = useScan(!!clock);
  const weekday = t.raw("weekdays")[day] as string;
  return (
    <div id="hero-example" ref={stage} data-demo="scan" className={styles.stage}>
      {lessons.map(lesson => (
        <i key={lesson.id} data-transfer="" aria-hidden="true" className={styles.transfer}
          style={{ background: resolveLessonAppearance(lesson).gradientColors[1] }} />
      ))}
      <PaperSheet lessons={lessons} weekday={weekday} />
      <HeroPhone pause={pause} lessons={lessons} weekday={weekday} day={day} week={week}
        selected={selected} clock={clock} automatic={automatic} breakEnd={breakEnd}
        onMove={offset => choose(addDays(date, offset))} onReset={() => choose(null)} />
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
        <h1 className="text-[clamp(1.75rem,9.4vw,3.65rem)] max-[355px]:text-[max(1.75rem,8.9vw)] font-black leading-[1.08] tracking-[-0.045em] text-site-text md:text-[clamp(2.1rem,4.65vw,4.15rem)]">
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
          {" "}<span className="hidden md:block">{hero.rich("scan.assistant", {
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
          <IntentLink href={`/${locale}/download`} className="planit-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-site-border-strong bg-site-surface px-5 font-bold text-site-text shadow-sm transition-colors hover:border-brand-strong max-lg:hidden">
            <LinkLoader size={18}><DownloadSimple size={18} weight="bold" aria-hidden="true" /></LinkLoader>{hero("ctaSecondary")}
          </IntentLink>
        </div>
        <p className="mt-3.5 max-w-[60ch] text-pretty text-[13px] font-medium leading-5 text-site-muted lg:text-sm">
          <strong className="text-site-text">{hero("scan.free")}</strong> {hero("scan.note")}
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-[520px] [container-type:inline-size] md:col-start-2 md:row-span-2 md:row-start-1">
        <ScheduleExample />
      </div>
      <IntentLink data-snow-shelter="" href={`/${locale}/orbit`} className={styles.orbit}>
        <OrbitBrandLogo className="size-8 shrink-0" />
        <strong>{nav("orbit")}</strong>
        <span>{hero("trial")}</span>
        <LinkLoader size={16}><ArrowRight size={16} weight="bold" aria-hidden="true" /></LinkLoader>
      </IntentLink>
    </div>
  );
}
