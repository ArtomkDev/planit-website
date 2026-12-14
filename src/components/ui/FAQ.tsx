import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AccentRule } from "./AccentRule";
import { SUPPORT_EMAIL, SUPPORT_URL } from "@/lib/site";

export const faqItems = ["price", "account", "start", "offline", "ios", "reminders", "sharing", "files", "demo", "privacy"] as const;

export async function FAQ() {
  const t = await getTranslations("FAQ");
  const locale = await getLocale();

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative z-20 mx-auto w-full max-w-5xl px-6 py-16 md:py-20">
      <span className="mb-4 inline-flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.1em] text-site-muted">
        <AccentRule />{t("badge")}
      </span>
      <h2 id="faq-title" className="max-w-2xl text-balance text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{t("title")}</h2>
      <div className="mt-8 divide-y divide-site-border border-y border-site-border">
        {faqItems.map((item) => (
          <details key={item} name="planit-faq" data-faq={item} className="faq-item group">
            <summary className="-mx-2 flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 rounded-xl px-2 py-5 text-base font-bold text-site-text transition-colors hover:bg-site-surface/75 hover:text-brand-strong marker:content-none [&::-webkit-details-marker]:hidden">
              <span>{t(`items.${item}.question`)}</span>
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="faq-icon size-6 shrink-0 text-brand-strong">
                <path d="M12 6v12M6 12h12" />
              </svg>
            </summary>
            <div className="faq-answer">
              <p className="max-w-[70ch] pb-6 text-base leading-7 text-site-muted sm:pr-6">{t(`items.${item}.answer`)}</p>
            </div>
          </details>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
        <a href={SUPPORT_URL} className="inline-flex min-h-11 items-center text-sm font-bold text-brand-strong underline decoration-site-border-strong underline-offset-4 transition-colors [overflow-wrap:anywhere] hover:decoration-current">{t("support", { email: SUPPORT_EMAIL })}</a>
        <Link href={`/${locale}/wiki/privacy`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 transition-colors hover:text-site-text">{t("privacyLink")}</Link>
        <Link href={`/${locale}/wiki/delete`} className="inline-flex min-h-11 items-center text-sm font-semibold text-site-muted underline decoration-site-border-strong underline-offset-4 transition-colors hover:text-site-text">{t("deleteLink")}</Link>
      </div>
    </section>
  );
}
