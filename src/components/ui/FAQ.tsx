import { Fragment } from "react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AccentRule } from "./AccentRule";
import { AskNote } from "./AskNote";
import { ASSISTANT_URL } from "@/lib/site";

const faqItems = ["free", "scan", "assistant", "price", "trial", "account", "start", "offline", "ios", "reminders", "sharing", "files", "demo", "privacy"] as const;

export async function getFaqItems() {
  const t = await getTranslations("FAQ");
  const orbit = await getTranslations("Orbit");
  const limits = { price: orbit("price"), free: orbit("freeAI"), paid: orbit("orbitAI") };
  const platforms = (await getTranslations("Platforms"))("mobile");
  return faqItems.map(item => ({
    item,
    question: t(`items.${item}.question`, { platforms }),
    answer: t(`items.${item}.answer`, limits),
  }));
}

export function FAQItem({ group, item, question, answer, children }: {
  group: string;
  item: string;
  question: string;
  answer: string;
  children?: React.ReactNode;
}) {
  return (
    <details name={group} data-faq={item} className="faq-item group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold text-site-text marker:content-none [&::-webkit-details-marker]:hidden">
        <span>{question}</span>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="faq-icon size-6 shrink-0 text-brand-strong">
          <path d="M12 6v12M6 12h12" />
        </svg>
      </summary>
      <div className="faq-answer">
        <p className="max-w-[70ch] pb-6 text-base leading-7 text-site-muted sm:pr-6">{answer}</p>
        {children}
      </div>
    </details>
  );
}

export async function FAQ({ items }: { items: Awaited<ReturnType<typeof getFaqItems>> }) {
  const t = await getTranslations("FAQ");
  const locale = await getLocale();
  const nav = await getTranslations("Navigation");
  const examples = await getTranslations("Hero.examples");

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-10 md:py-14 lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-x-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
      <span className="mb-4 inline-flex items-center gap-3 text-base font-bold text-brand-strong">
        <AccentRule />{t("badge")}
      </span>
      <h2 id="faq-title" className="max-w-2xl text-balance text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{t("title")}</h2>
        <div className="mt-12 max-lg:hidden"><AskNote /></div>
      </div>
      <div>
      <div className="mt-6 divide-y divide-site-border border-y border-site-border lg:mt-2">
        {items.map(({ item, question, answer }, index) => (
          <Fragment key={item}>
            {index === 6 && (
              <label className="flex min-h-14 cursor-pointer items-center gap-3 font-bold text-brand-strong">
                <input type="checkbox" className="size-5 accent-brand-strong" data-more-faq="" />
                {t("more")}
              </label>
            )}
            <FAQItem group="planit-faq" item={item} question={question} answer={answer}>
              {item === "scan" && (
                <Link href={`/${locale}/getting-started#scan`} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">
                  {nav("gettingStarted")}
                </Link>
              )}
              {item === "assistant" && (
                <a href={ASSISTANT_URL} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">
                  {examples("open")}
                </a>
              )}
              {item === "price" && (
                <Link href={`/${locale}/orbit#compare`} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">
                  {t("orbitLink")}
                </Link>
              )}
            </FAQItem>
          </Fragment>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6">
        <Link href={`/${locale}/wiki/delete`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 hover:text-site-text">{nav("delete")}</Link>
        <Link href={`/${locale}/wiki/privacy`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 hover:text-site-text">{t("privacyLink")}</Link>
      </div>
      <div className="mt-8 lg:hidden"><AskNote /></div>
      </div>
    </section>
  );
}
