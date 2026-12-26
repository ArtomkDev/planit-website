import { OrbitPrice } from "@/components/ui/OrbitPrice";
import { ChoiceStrip } from "@/components/ui/ChoiceStrip";
import { ClientMessages } from "@/components/i18n/ClientMessages";
import { OrbitPlan } from "@/components/ui/OrbitPlan";
import { ArrowDown, ArrowRight, Check, Minus } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CharacterScene } from "@/components/ui/CharacterScene";
import { AskNote } from "@/components/ui/AskNote";
import { FAQItem, SearchableQuestions } from "@/components/ui/FAQ";
import { Ink } from "@/components/motion/Ink";
import { createPageMetadata } from "@/lib/seo";
import { APP_URL } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

const features = ["week", "focus", "cloud"] as const;

const rows = [
  ["monthly", "free", "price"],
  ["assistant", "freeAI", "orbitAI"],
  ["scans", "freeScans", "orbitScans"],
  ["plans", "one", "unlimited"],
  ["replan", "no", "yes"],
  ["storage", "small", "large"],
  ["file", "fileSize", "fileSize"],
  ["changes", "five", "five"],
  ["bulk", "no", "yes"],
  ["timer", "yes", "yes"],
  ["urgency", "yes", "yes"],
  ["checklists", "yes", "yes"],
  ["weekly", "yes", "yes"],
  ["blockTimer", "no", "yes"],
  ["offsets", "single", "five"],
  ["recurring", "no", "yes"],
  ["forecast", "no", "yes"],
  ["exam", "no", "yes"],
  ["update", "no", "yes"],
  ["reports", "no", "yes"],
  ["custom", "no", "yes"],
  ["themes", "no", "yes"],
  ["ads", "no", "yes"],
  ["pictures", "freePictures", "orbitPictures"],
  ["icons", "freeIcons", "orbitIcons"],
  ["schedules", "yes", "yes"],
  ["tasks", "yes", "yes"],
  ["sync", "yes", "yes"],
  ["reminders", "yes", "yes"],
  ["widgets", "yes", "yes"],
] as const;

const highlights = new Set(["monthly", "assistant", "scans", "plans", "replan", "storage"]);

const questions = ["planning", "ai", "trial", "payment", "methods", "cancel", "refund", "files", "style"] as const;
const heading = "text-balance text-3xl font-black tracking-tight sm:text-4xl md:text-5xl";
const columns = "mt-12 px-2 md:mt-20 lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-x-14";
const aside = "lg:sticky lg:top-28 lg:self-start";
const textLink = "inline-flex min-h-11 items-center font-semibold text-brand-strong underline underline-offset-4";
const orbitUrl = new URL("/orbit", APP_URL).href;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Orbit" });
  return createPageMetadata({ locale, path: "/orbit", title: t("title"), description: t("description") });
}

export default async function OrbitPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Orbit");
  const nav = await getTranslations("Navigation");
  const platforms = (await getTranslations("Platforms"))("mobile");

  return (
    <article className="mx-auto w-full max-w-7xl px-4 pt-5 pb-16 sm:px-6 md:pt-8 md:pb-24">
      <header className="relative isolate grid items-center overflow-hidden rounded-[2rem] bg-[#292250] px-5 py-6 text-white sm:p-10 lg:grid-cols-2 lg:p-14">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_15%,#8856dc,transparent_52%)] lg:bg-[url('/images/orbit/sky.svg')] lg:bg-size-[100%_100%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#241c50] via-[#292061]/90 to-transparent lg:bg-linear-to-r lg:via-[#292061]/65" />
        <h1>
          <span className="sr-only">{nav("orbit")}</span>
          <Image src="/images/orbit/wordmark.svg" alt="" width={440} height={110} unoptimized className="w-48 sm:w-72 lg:w-80" />
        </h1>
        <CharacterScene src="/images/orbit/flight.svg" alt="" width={720} height={436} fetchPriority="high"
          className="row-start-1 mx-auto mb-1 w-full max-w-60 sm:mb-3 sm:max-w-xs lg:col-start-2 lg:row-span-2 lg:mb-0 lg:max-w-none" />
        <div className="max-w-xl lg:col-start-1">
          <p className="mt-3 text-pretty text-base leading-snug font-medium sm:text-xl">{t("intro")}</p>
          <p className="mt-4 flex flex-wrap items-baseline sm:mt-6 gap-x-2">
            <strong className="text-2xl font-black tracking-tight sm:text-3xl"><OrbitPrice fallback={t("price")} period={t("period")} /></strong>
          </p>
          <p className="mt-1 text-sm leading-6 text-white/85">{t("renewal")}</p>
          <p className="mt-4 font-bold text-brand-teal sm:mt-5">{t("trial")}</p>
          <p className="mt-1 text-pretty text-sm leading-5 text-white/90 sm:leading-6">{t("availability")}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 sm:mt-6">
            <a href={orbitUrl} className="planit-press inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand-teal px-5 py-3 text-center text-sm font-bold text-[#102825] sm:text-base transition-colors hover:bg-white focus-visible:outline-white">
              {t("open")}<ArrowRight aria-hidden="true" weight="bold" size={20} className="shrink-0" />
            </a>
            <a href="#compare" className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-white">
              {t("compareLink")}<ArrowDown aria-hidden="true" weight="bold" size={18} />
            </a>
          </div>
        </div>
      </header>

      <ClientMessages locale={locale} namespaces={["Orbit", "Navigation", "DecorativeCards"]}>
        <OrbitPlan />
      </ClientMessages>
      <section className="mt-12 px-2">
        <h2 className={heading}>{t("features")}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3 md:gap-5">
          {features.map((id) => (
            <div key={id} className="overflow-hidden rounded-3xl border border-site-border bg-site-surface">
              <CharacterScene src={`/images/orbit/${id}.svg`} version={id === "focus" ? 3 : 2} alt="" width={360} height={180} className="w-full rounded-3xl" />
              <h3 className="mt-4 px-5 text-2xl font-bold tracking-tight">{t(`${id}.title`)}</h3>
              <p className="mt-2 max-w-prose text-pretty px-5 pb-5 leading-6 text-site-muted">{t(`${id}.body`)}</p>
            </div>
          ))}
        </div>
      </section>

        <section id="compare" className={`${columns} scroll-mt-24`}>
          <div className={aside}>
          <h2 id="compare-title" className={`${heading} lg:text-[2.6rem] lg:leading-[1.08]`}>{t("comparison")}</h2>
          <p className="mt-4 max-w-prose text-pretty leading-7 text-site-muted">{t("compareIntro")}</p>
          </div>
          <div className="min-w-0 lg:[&>.choice-strip]:mt-1">
          <ChoiceStrip
            name="comparison"
            legend={t("view")}
            controls="plans"
            choices={[
              { value: "highlights", label: t("highlights") },
              { value: "onlyDifferences", label: t("onlyDifferences") },
              { value: "all", label: t("all") },
            ]}
          />
          <table id="plans" aria-labelledby="compare-title" className="mt-3 w-full table-fixed text-center text-sm [overflow-wrap:anywhere] max-[360px]:text-[13px] sm:text-base">
            <thead className="sticky top-[var(--header-height)] z-10 bg-site-bg shadow-[0_1px_var(--site-border)]">
              <tr>
                <th scope="col" className="w-[46%] py-4 text-left sm:w-1/2">{t("feature")}</th>
                <th scope="col" className="px-1 py-4">{t("free")}</th>
                <th scope="col" className="rounded-t-2xl bg-brand-soft px-1 py-4 text-brand-strong">{nav("orbit")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([key, free, paid]) => (
                <tr key={key} data-highlight={highlights.has(key) || undefined} data-equal={free === paid || undefined} className="border-t border-site-border last:[&>td:last-child]:rounded-b-2xl">
                  <th scope="row" className="py-4 pr-2 text-left font-medium">{t(key, { platforms })}</th>
                  {[free, paid].map((value, column) => (
                    <td key={column} className={column ? "bg-brand-soft px-1 py-4 font-bold text-brand-strong" : "px-1 py-4 text-site-muted"}>
                      {value === "yes" || value === "no" ? (
                        <>
                          <span className="sr-only">{t(value)}</span>
                          {value === "yes"
                            ? <Check aria-hidden="true" className="mx-auto" weight="bold" size={22} />
                            : <Minus aria-hidden="true" className="mx-auto" size={20} />}
                        </>
                      ) : key === "monthly" && column ? (
                        <span data-ink="" className="relative inline-block max-w-full lg:has-[[data-amount]]:px-3">
                          <OrbitPrice fallback={t(value)} />
                          <svg aria-hidden="true" viewBox="0 0 120 50" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="pointer-events-none absolute inset-x-0 -inset-y-2 hidden h-[calc(100%+1rem)] w-full lg:[[data-amount]+&]:block">
                            <Ink d="M88 6C50-3 6 6 5 26C4 45 50 49 80 44C114 38 124 18 100 9C82 2 52 3 34 9" at={250} total={760} vectorEffect="non-scaling-stroke" />
                          </svg>
                        </span>
                      ) : t(value)}
                      {(key === "assistant" || key === "scans") && (
                        <span aria-hidden="true" className="mx-auto mt-2 block h-1.5 w-4/5 overflow-hidden rounded-full bg-site-border">
                          <span className={`block h-full rounded-full ${column ? "bg-brand-strong" : "bg-site-muted"}`}
                            style={{ width: `${100 * Number(t(value)) / Number(t(paid))}%` }} />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={orbitUrl} className="planit-press inline-flex min-h-12 items-center gap-2 rounded-2xl bg-site-text px-5 py-3 text-sm font-bold text-site-bg sm:text-base">
              {t("open")}<ArrowRight aria-hidden="true" weight="bold" size={18} className="shrink-0" />
            </a>
            <a href={APP_URL} className={textLink}>{t("continueFree")}</a>
          </div>
          </div>
        </section>

        <section className={columns}>
          <div className={aside}>
            <h2 className={`${heading} lg:text-[2.6rem] lg:leading-[1.08]`}>{t("billing")}</h2>
            <div className="mt-12 max-lg:hidden"><AskNote /></div>
          </div>
          <div>
          <SearchableQuestions>
            {questions.map((id) => (
              <FAQItem key={id} group="orbit-faq" item={id} question={t(`questions.${id}.question`)} answer={t(`questions.${id}.answer`)}>
                {id === "refund" && <a className={textLink} href="https://paddle.net/">{t("support")}</a>}
              </FAQItem>
            ))}
          </SearchableQuestions>
          <div className="mt-4 flex flex-wrap gap-x-6 text-sm">
            <Link className={textLink} href={`/${locale}/wiki/terms`}>{nav("terms")}</Link>
            <Link className={textLink} href={`/${locale}/wiki/privacy`}>{nav("privacy")}</Link>
            <Link className={textLink} prefetch={false} href={`/${locale}/wiki/provider`}>{nav("provider")}</Link>
            <a className={textLink} href="https://www.paddle.com/legal/refund-policy">{nav("refunds")}</a>
          </div>
          <a href={orbitUrl} className="mt-6 inline-flex min-h-13 items-center gap-2 rounded-2xl bg-site-text px-5 py-3 text-center text-sm font-bold text-site-bg sm:text-base">
            {t("open")}<ArrowRight aria-hidden="true" weight="bold" size={20} className="shrink-0" />
          </a>
          <div className="mt-10 lg:hidden"><AskNote /></div>
          </div>
        </section>
    </article>
  );
}
