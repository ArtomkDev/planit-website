"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "@phosphor-icons/react";
import { AndroidRobotLogo } from "@/components/ui/BrandIcons";
import { Wordmark } from "@/components/ui/Wordmark";
import { useState, useRef } from "react";

import { DONATION_OPTIONS, PLAY_MARKET_URL } from "@/lib/site";

export const Footer = ({ contentLinks = [] }: { contentLinks?: { href: string; title: string }[] }) => {
  const tNav = useTranslations("Navigation");
  const tFooter = useTranslations("Footer");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const backgroundText = ["P", "l", "a", "n", "I", "t", "."];
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  // Створюємо масив посилань на HTML-елементи кожної букви
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Точне відстеження мишки по реальних координатах букв
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const mouseX = e.clientX;
    let foundIndex = null;

    // Перевіряємо кожну букву: чи знаходиться курсор в її межах по осі X
    for (let i = 0; i < letterRefs.current.length; i++) {
      const el = letterRefs.current[i];
      if (el) {
        const rect = el.getBoundingClientRect();
        if (mouseX >= rect.left && mouseX <= rect.right) {
          foundIndex = i;
          break; // Знайшли потрібну букву, зупиняємо цикл
        }
      }
    }

    if (hoveredIndex !== foundIndex) {
      setHoveredIndex(foundIndex);
    }
  };

  const handlePointerLeave = () => {
    setHoveredIndex(null);
  };

  return (
    <footer
      onPointerMove={reduceMotion ? undefined : handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative z-10 mt-auto w-full overflow-hidden border-t border-site-border bg-site-bg pb-8 pt-24"
    >
      {/* Задній шар з великими буквами */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center">
        <div className="flex w-full justify-center whitespace-nowrap text-[28vw] font-black leading-none tracking-tight">
          {backgroundText.map((letter, index) => (
            <motion.span
              key={index}
              ref={(el) => {
                letterRefs.current[index] = el;
              }}
              animate={{
                y: hoveredIndex === index ? "-8%" : "0%",
              }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className={`inline-block cursor-default transition-colors duration-300 ${
                hoveredIndex === index
                  ? "text-brand"
                  : "text-site-surface-muted dark:text-site-surface/30"
              }`}
            >
              {letter}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Передній шар з контентом (Матове скло) */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-12 px-6 md:gap-24">
        
        <div className="grid grid-cols-1 gap-12 rounded-3xl bg-site-surface/90 p-5 sm:p-8 shadow-[0_24px_70px_-48px_var(--site-surface-shadow)] ring-1 ring-site-border/70 backdrop-blur-md md:grid-cols-12 lg:gap-8">
          
          <div className="flex flex-col gap-6 md:col-span-6 lg:col-span-5">
            <Link href={`/${locale}`} className="w-fit text-4xl font-black tracking-tight text-site-text transition-opacity hover:opacity-75">
              <Wordmark />
            </Link>
            <p className="max-w-sm text-sm font-medium leading-relaxed text-site-muted md:text-base">
              {tFooter("description")}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <motion.a
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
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

          <div className="flex flex-col gap-6 md:col-span-3 lg:col-span-2 lg:col-start-8">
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
              {contentLinks.map(link => <Link key={link.href} href={link.href} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">{link.title}</Link>)}            </nav>
          </div>

          <div className="flex flex-col gap-6 md:col-span-3 lg:col-span-2">
            <h2 className="text-sm font-bold tracking-tight text-site-text md:text-base">{tFooter("legal")}</h2>
            <nav aria-label={tFooter("legal")} className="flex flex-col gap-1 text-sm font-medium text-site-muted">
              <Link href={`/${locale}/wiki/privacy`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("privacy")}
              </Link>
              <Link href={`/${locale}/wiki/terms`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("terms")}
              </Link>
              <Link href={`/${locale}/wiki/delete`} className="flex min-h-11 w-fit items-center transition-colors hover:text-brand-strong">
                {tNav("delete")}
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
        </div>

        {/* Нижня панель */}
        <div className="flex w-full flex-col items-center justify-between gap-6 pt-2 text-sm font-medium text-site-soft md:flex-row">
          <div className="max-w-xl text-center md:text-left">
            <p>© {currentYear} Artomk · PlanIt</p>
            <p className="mt-2 text-sm leading-6 text-site-soft">
              {tFooter("androidTrademarks")}{" "}
              {tFooter.rich("androidAttribution", {
                source: (chunks) => (
                  <a href="https://developer.android.com/distribute/marketing-tools/brand-guidelines" className="underline underline-offset-4 hover:text-site-text">
                    {chunks}
                  </a>
                ),
                license: (chunks) => (
                  <a href="https://creativecommons.org/licenses/by/3.0/" className="underline underline-offset-4 hover:text-site-text">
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
