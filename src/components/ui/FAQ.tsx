import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AccentRule } from "./AccentRule";
import { SUPPORT_URL } from "@/lib/site";

const faqItems = ["free", "price", "trial", "account", "start", "offline", "ios", "reminders", "sharing", "files", "demo", "privacy"] as const;

export async function getFaqItems() {
  const t = await getTranslations("FAQ");
  const orbit = await getTranslations("Orbit");
  const price = orbit("price");
  const platforms = (await getTranslations("Platforms"))("mobile");
  return faqItems.map(item => ({
    item,
    question: t(`items.${item}.question`, { platforms }),
    answer: t(`items.${item}.answer`, { price }),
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
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-bold text-site-text marker:content-none [&::-webkit-details-marker]:hidden">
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

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative z-20 mx-auto w-full max-w-5xl px-6 py-16 md:py-20">
      <span className="mb-4 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-brand-strong">
        <AccentRule />{t("badge")}
      </span>
      <h2 id="faq-title" className="max-w-2xl text-balance text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{t("title")}</h2>
      <div className="mt-8 divide-y divide-site-border border-y border-site-border">
        {items.map(({ item, question, answer }) => (
          <FAQItem key={item} group="planit-faq" item={item} question={question} answer={answer}>
            {item === "price" && (
              <Link href={`/${locale}/orbit#compare`} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">
                {t("orbitLink")}
              </Link>
            )}
          </FAQItem>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6">
        <Link href={`/${locale}/wiki/delete`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 hover:text-site-text">{nav("delete")}</Link>
        <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center font-semibold text-brand-strong underline decoration-site-border-strong underline-offset-4 hover:decoration-current">{t("support")}</a>
        <Link href={`/${locale}/wiki/privacy`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 hover:text-site-text">{t("privacyLink")}</Link>
      </div>
    </section>
  );
}
