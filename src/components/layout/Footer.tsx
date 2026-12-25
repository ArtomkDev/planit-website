"use client";

import Link from "next/link";
import { ArrowUp } from "@phosphor-icons/react";
import { useTranslations, useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { LinkLoader } from "@/components/ui/Loaders";
import { Wordmark } from "@/components/ui/Wordmark";
import { Snowfall } from "@/components/winter/Snowfall";
import { Snowman } from "@/components/winter/Snowman";
import { useState, useRef } from "react";

import { APP_STORE_URL, PLAY_MARKET_URL, SUPPORT_URL } from "@/lib/site";

export const Footer = ({ contentLinks = [] }: { contentLinks?: { href: string; title: string }[] }) => {
  const tNav = useTranslations("Navigation");
  const tFooter = useTranslations("Footer");
  const platform = useTranslations("Platforms.items");
  const locale = useLocale();
  const stores = [
    { label: platform("ios.button"), href: APP_STORE_URL },
    { label: platform("android.button"), href: PLAY_MARKET_URL },
  ];
  const groups = [
    {
      title: tFooter("product"),
      links: [
        { href: `/${locale}`, title: tNav("home") },
        { href: `/${locale}#features`, title: tNav("features") },
        { href: `/${locale}#platforms`, title: tNav("platforms") },
        { href: `/${locale}/download`, title: tNav("download") },
        { href: `/${locale}/orbit`, title: tNav("orbit") },
        { href: `/${locale}/characters`, title: tNav("characters") },
        { href: `/${locale}/updates`, title: tNav("updates") },
      ],
    },
    {
      title: tNav("supportSection"),
      links: [
        { href: `/${locale}#faq`, title: tNav("faq") },
        ...contentLinks,
        { href: `/${locale}/status`, title: tNav("status") },
        { href: SUPPORT_URL, title: tNav("support") },
        { href: "https://www.paddle.com/legal/refund-policy", title: tNav("refunds") },
      ],
    },
    {
      title: tFooter("legal"),
      links: ["privacy", "terms", "delete", "cookies", "licenses", "provider"].map(kind => ({
        href: `/${locale}/wiki/${kind}`, title: tNav(kind),
      })),
      preferences: true,
    },
  ];
  const reduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const backgroundText = ["P", "l", "a", "n", "I", "t", "."];
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Створюємо масив посилань на HTML-елементи кожної букви
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Точне відстеження мишки по реальних координатах букв
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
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
      data-site-footer
      onPointerMove={reduceMotion ? undefined : handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative z-10 mt-auto w-full overflow-hidden border-t border-site-border bg-site-bg pb-8 pt-8 md:pt-14"
    >
      {/* Задній шар з великими буквами */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center">
        <div className="flex w-full justify-center whitespace-nowrap text-[min(24vw,21rem)] font-black leading-none tracking-tight">
          {backgroundText.map((letter, index) => (
            <motion.span
              key={index}
              ref={(el) => {
                letterRefs.current[index] = el;
              }}
              animate={{
                y: hoveredIndex === index ? "-8%" : "0%",
              }}
              transition={{ type: "spring", stiffness: 340, damping: 31 }}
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
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:gap-8">

        <div data-snow="15" data-loop="" className="relative grid grid-cols-2 gap-x-4 gap-y-5 rounded-3xl bg-site-surface/90 p-5 sm:p-8 shadow-[0_24px_70px_-48px_var(--site-surface-shadow)] ring-1 ring-site-border/70 backdrop-blur-md md:grid-cols-3 md:gap-8 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">

          <Snowman />
          <div className="col-span-full flex flex-col gap-4 lg:col-span-1">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/${locale}`} className="inline-flex min-h-11 items-center text-3xl font-black tracking-tight text-site-text hover:opacity-75">
                <Wordmark />
              </Link>
              <a href="#main-content" className="header-icon inline-flex shrink-0" aria-label={tFooter("top")} title={tFooter("top")}>
                <ArrowUp size={19} weight="bold" aria-hidden="true" />
              </a>
            </div>
            <p className="max-w-sm text-sm font-medium leading-relaxed text-site-muted md:text-base">
              {tFooter("description")}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {stores.map(({ href, label }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-full border border-site-border bg-site-surface-muted px-4 text-sm font-bold transition-colors hover:border-brand-strong hover:text-brand-strong">
                  {label}
                </a>
              ))}
            </div>
            <svg aria-hidden="true" data-ink="" viewBox="0 0 300 150" fill="none" strokeLinecap="round" strokeLinejoin="round" className="overflow-visible mt-auto w-full max-w-72 max-lg:hidden">
              <mask id="plane-trail" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="150">
                <path className="plane-trail" d="M6 138C64 146 124 132 126 88C127 50 74 48 74 84C74 124 194 131 239 78" pathLength="1" stroke="#fff" strokeWidth="3.5" />
              </mask>
              <path mask="url(#plane-trail)" d="M6 138C64 146 124 132 126 88C127 50 74 48 74 84C74 124 194 131 239 78" stroke="var(--brand-strong)" strokeWidth="2.5" strokeDasharray="1 9" />
              <g className="plane">
                <path d="M214 66L290 18L262 98L243 73Z" fill="#fffdf7" stroke="#8a8798" strokeWidth="1.5" />
                <path d="M243 73L290 18L236 101Z" fill="var(--brand)" stroke="#8a8798" strokeWidth="1.5" />
                <path d="M228 62L272 34M236 66L276 36" stroke="#3a55c9" strokeOpacity=".5" strokeWidth="1.5" />
              </g>
            </svg>
          </div>

          {groups.map(group => (
            <div key={group.title} className="min-w-0 last:col-span-full md:last:col-span-1">
              <h2 className="text-sm font-bold tracking-tight text-site-text md:text-base">{group.title}</h2>
              <nav aria-label={group.title} className="mt-2 flex flex-col text-sm font-medium text-site-muted [overflow-wrap:anywhere]">
                {group.links.map(link => (
                  <Link key={link.href} href={link.href} prefetch={false} className="relative flex min-h-11 min-w-11 w-fit items-center py-2.5 transition-colors hover:text-brand-strong">
                    {link.title}
                    <span className="absolute left-full ml-1"><LinkLoader size={16} /></span>
                  </Link>
                ))}
                {group.preferences && (
                  <button type="button" onClick={() => window.dispatchEvent(new Event("planit:cookie-preferences"))}
                    className="flex min-h-11 w-fit items-center text-left transition-colors hover:text-brand-strong [@media(scripting:none)]:hidden">
                    {tFooter("cookieSettings")}
                  </button>
                )}
              </nav>
            </div>
          ))}
        </div>

        {/* Нижня панель */}
        <div className="text-sm font-medium text-site-soft">
          <div data-snow-shelter="" className="max-w-4xl leading-6">
            <p suppressHydrationWarning>© {currentYear} Artomk · PlanIt</p>
            <p className="mt-2 text-sm leading-6 text-site-soft">
              {tFooter("appleTrademarks")}{" "}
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
        </div>
      </div>
      <Snowfall />
    </footer>
  );
};
