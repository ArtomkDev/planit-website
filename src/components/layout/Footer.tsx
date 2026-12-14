"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Heart } from "@phosphor-icons/react";
import { AndroidRobotLogo } from "@/components/ui/BrandIcons";
import { Wordmark } from "@/components/ui/Wordmark";
import {
  useCallback,
  useEffect,
  useState,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from "react";

import { APP_STORE_URL, DONATION_OPTIONS, PLAY_MARKET_URL, SUPPORT_EMAIL, SUPPORT_URL } from "@/lib/site";

const backgroundText = ["P", "l", "a", "n", "I", "t", "."];
const dotSparkOffsets = [
  { x: -46, y: -38, color: "var(--brand)" },
  { x: 0, y: -56, color: "var(--brand-teal)" },
  { x: 46, y: -36, color: "var(--brand-pink)" },
  { x: 58, y: 6, color: "var(--brand)" },
  { x: 42, y: 44, color: "var(--brand-teal)" },
  { x: -2, y: 56, color: "var(--brand-pink)" },
  { x: -44, y: 42, color: "var(--brand)" },
  { x: -58, y: 4, color: "var(--brand-teal)" },
] as const;

interface FooterLetterProps {
  letter: string;
  pointerX: MotionValue<number>;
  containerRef: RefObject<HTMLDivElement | null>;
  reduceMotion: boolean | null;
  isDot?: boolean;
  dotSparkId?: number;
  dotRef?: RefObject<HTMLSpanElement | null>;
}

function FooterLetter({
  letter,
  pointerX,
  containerRef,
  reduceMotion,
  isDot = false,
  dotSparkId = 0,
  dotRef,
}: FooterLetterProps) {
  const localRef = useRef<HTMLSpanElement>(null);
  const spanRef = dotRef ?? localRef;
  const geometryRef = useRef({ center: 0, sigma: 200 });

  useEffect(() => {
    if (reduceMotion) return;
    const container = containerRef.current;
    const span = spanRef.current;
    if (!container || !span) return;

    const measure = () => {
      const rect = span.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      geometryRef.current = {
        center: rect.left + rect.width / 2,
        sigma: Math.max(rect.width * 1.15, containerRect.width * 0.14, 90),
      };
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, reduceMotion, spanRef]);

  const rawInfluence = useTransform(pointerX, (x) => {
    if (reduceMotion || Number.isNaN(x)) return 0;
    const { center, sigma } = geometryRef.current;
    if (!sigma) return 0;
    const distance = x - center;
    const influence = Math.exp(-(distance * distance) / (2 * sigma * sigma));
    return influence < 0.002 ? 0 : influence;
  });

  const smoothInfluence = useSpring(rawInfluence, {
    stiffness: 260,
    damping: 26,
    mass: 0.4,
  });

  const y = useTransform(smoothInfluence, [0, 1], ["0%", "-12%"]);
  const scale = useTransform(smoothInfluence, [0, 1], [1, 1.055]);

  return (
    <motion.span
      ref={spanRef}
      style={reduceMotion ? undefined : { y, scale }}
      className="relative inline-block cursor-default text-site-surface-muted will-change-transform dark:text-site-surface/30"
    >
      {letter}
      <motion.span
        aria-hidden="true"
        style={{
          opacity: reduceMotion
            ? 0
            : isDot && dotSparkId > 0
              ? 1
              : smoothInfluence,
        }}
        className="pointer-events-none absolute inset-0 text-brand"
      >
        {letter}
      </motion.span>
      {isDot && dotSparkId > 0 && !reduceMotion && (
        <span
          key={dotSparkId}
          className="pointer-events-none absolute left-1/2 top-[72%] h-0 w-0"
        >
          {dotSparkOffsets.map((spark, sparkIndex) => (
            <span
              key={sparkIndex}
              className="planit-pixel-spark"
              style={
                {
                  backgroundColor: spark.color,
                  "--spark-x": `${spark.x}px`,
                  "--spark-y": `${spark.y}px`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
    </motion.span>
  );
}

export const Footer = ({ contentLinks = [] }: { contentLinks?: { href: string; title: string }[] }) => {
  const tNav = useTranslations("Navigation");
  const tFooter = useTranslations("Footer");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const [dotSparkId, setDotSparkId] = useState(0);

  const letterContainerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const sparkTimerRef = useRef<number | null>(null);
  const pointerX = useMotionValue(Number.NaN);

  useEffect(() => {
    return () => {
      if (sparkTimerRef.current !== null) {
        window.clearTimeout(sparkTimerRef.current);
      }
    };
  }, []);

  const triggerDotSpark = useCallback(() => {
    if (reduceMotion) return;
    setDotSparkId((current) => current + 1);
    if (sparkTimerRef.current !== null) {
      window.clearTimeout(sparkTimerRef.current);
    }
    sparkTimerRef.current = window.setTimeout(() => {
      setDotSparkId(0);
      sparkTimerRef.current = null;
    }, 620);
  }, [reduceMotion]);

  const handleFooterClick = (event: MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    const target = event.target as Element | null;
    if (target?.closest("a, button, input, select, textarea")) return;
    const dotRect = dotRef.current?.getBoundingClientRect();
    if (
      dotRect &&
      event.clientX >= dotRect.left - 24 &&
      event.clientX <= dotRect.right + 24
    ) {
      triggerDotSpark();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    pointerX.set(e.clientX);
  };

  const handlePointerLeave = () => {
    pointerX.set(Number.NaN);
  };

  return (
    <footer
      onPointerEnter={reduceMotion ? undefined : handlePointerMove}
      onPointerMove={reduceMotion ? undefined : handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleFooterClick}
      className="relative z-10 mt-auto w-full overflow-hidden border-t border-site-border bg-site-bg pb-8 pt-24"
    >
      {/* Задній шар з великими буквами */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center">
        <div ref={letterContainerRef} className="flex w-full justify-center whitespace-nowrap text-[28vw] font-black leading-none tracking-tight">
          {backgroundText.map((letter, index) => {
            const isDot = index === backgroundText.length - 1;
            return (
              <FooterLetter
                key={index}
                letter={letter}
                pointerX={pointerX}
                containerRef={letterContainerRef}
                reduceMotion={reduceMotion}
                isDot={isDot}
                dotSparkId={isDot ? dotSparkId : 0}
                dotRef={isDot ? dotRef : undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Передній шар з контентом (Матове скло) */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-12 px-6 md:gap-24">

        <div className="grid grid-cols-1 gap-12 rounded-[28px] bg-site-surface/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_24px_70px_-48px_var(--site-surface-shadow)] ring-1 ring-site-border/75 backdrop-blur-md dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_70px_-48px_var(--site-surface-shadow)] sm:p-8 md:grid-cols-12 lg:gap-8">

          <div className="flex flex-col gap-6 md:col-span-12 lg:col-span-5">
            <Link href={`/${locale}`} className="w-fit text-4xl font-black tracking-tight text-site-text transition-opacity hover:opacity-75">
              <Wordmark />
            </Link>
            <p className="max-w-sm text-sm font-medium leading-relaxed text-site-muted md:text-base">
              {tFooter("description")}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <motion.a
                whileHover={reduceMotion ? undefined : { scale: 1.05, y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                href={PLAY_MARKET_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tFooter("status")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-site-border bg-site-surface-muted text-site-muted transition-colors hover:border-site-border-strong hover:bg-site-surface"
              >
                <AndroidRobotLogo className="h-5 w-5" />
              </motion.a>
            </div>
            {DONATION_OPTIONS.length > 0 ? (
              <div className="mt-2 flex max-w-sm flex-col gap-3 rounded-2xl border border-brand/30 bg-brand-soft/40 p-4">
                <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-site-text md:text-base">
                  <Heart weight="fill" className="h-5 w-5 text-brand" aria-hidden="true" />
                  {tFooter("donateTitle")}
                </h2>
                <p className="text-sm font-medium leading-relaxed text-site-muted">{tFooter("donateText")}</p>
                <div className="flex flex-wrap gap-2">
                  {DONATION_OPTIONS.map((option) => (
                    <a
                      key={option.id}
                      href={option.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 items-center rounded-full border border-brand/40 bg-site-surface px-4 text-sm font-bold text-site-text transition-colors hover:border-brand hover:text-brand-strong"
                    >
                      {option.name}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-6 md:col-span-4 lg:col-span-2 lg:col-start-7">
            <h2 className="text-sm font-bold tracking-tight text-site-text md:text-base">{tFooter("product")}</h2>
            <nav aria-label={tFooter("product")} className="flex flex-col gap-1 text-sm font-medium text-site-muted">
              <Link href={`/${locale}`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("home")}
              </Link>
              <Link href={`/${locale}#features`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("features")}
              </Link>
              <Link href={`/${locale}#platforms`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("platforms")}
              </Link>
              <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("appStore")}
              </a>
              {contentLinks.map(link => <Link key={link.href} href={link.href} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">{link.title}</Link>)}
            </nav>
          </div>

          <div className="flex flex-col gap-6 md:col-span-4 lg:col-span-2">
            <h2 className="text-sm font-bold tracking-tight text-site-text md:text-base">{tFooter("legal")}</h2>
            <nav aria-label={tFooter("legal")} className="flex flex-col gap-1 text-sm font-medium text-site-muted">
              <Link href={`/${locale}/wiki/privacy`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("privacy")}
              </Link>
              <Link href={`/${locale}/wiki/terms`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("terms")}
              </Link>
              <Link href={`/${locale}/wiki/cookies`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("cookies")}
              </Link>
              <Link href={`/${locale}/wiki/licenses`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("licenses")}
              </Link>
              <button type="button" onClick={() => window.dispatchEvent(new Event("planit:cookie-preferences"))} className="flex min-h-11 w-fit items-center text-left transition-colors hover:text-brand-strong">
                {tFooter("cookieSettings")}
              </button>
            </nav>
          </div>

          <div className="flex flex-col gap-6 md:col-span-4 lg:col-span-2">
            <h2 className="text-sm font-bold tracking-tight text-site-text md:text-base">{tNav("supportSection")}</h2>
            <nav aria-label={tNav("supportSection")} className="flex flex-col gap-1 text-sm font-medium text-site-muted">
              <a href={SUPPORT_URL} className="flex min-h-11 w-fit flex-col justify-center py-1 transition-colors hover:text-brand-strong">
                <span>{tNav("support")}</span>
                <span className="text-site-soft [overflow-wrap:anywhere]">{SUPPORT_EMAIL}</span>
              </a>
              <Link href={`/${locale}/wiki/delete`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("delete")}
              </Link>
            </nav>
          </div>
        </div>

        {/* Нижня панель */}
        <div className="flex w-full flex-col items-center justify-between gap-6 pt-2 text-sm font-medium text-site-soft md:flex-row">
          <div className="max-w-xl text-center md:text-left">
            <p suppressHydrationWarning>© {currentYear} Artomk · PlanIt</p>
            <p className="mt-2 text-sm leading-6 text-site-soft">
              {tFooter("appleTrademarks")}{" "}
              {tFooter("androidTrademarks")}{" "}
              {tFooter.rich("androidAttribution", {
                source: (chunks) => (
                  <a
                    href="https://developer.android.com/distribute/marketing-tools/brand-guidelines"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-site-text"
                  >
                    {chunks}
                  </a>
                ),
                license: (chunks) => (
                  <a
                    href="https://creativecommons.org/licenses/by/3.0/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-site-text"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
          <a
            href={PLAY_MARKET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-2.5 rounded-full border border-site-border bg-site-surface-muted px-3 py-1.5 transition-colors hover:border-brand/45 hover:text-brand-strong"
          >
            <span className="tracking-wide">{tFooter("status")}</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
