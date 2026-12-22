import { ArrowDown, ArrowRight, Check, Minus } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CharacterScene } from "@/components/ui/CharacterScene";
import { FAQItem } from "@/components/ui/FAQ";
import { createPageMetadata } from "@/lib/seo";
import { APP_URL } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

const features = ["week", "focus", "cloud"] as const;

const rows = [
  ["replan", "no", "yes"],
  ["storage", "small", "large"],
  ["assistant", "freeAI", "orbitAI"],
  ["monthly", "free", "price"],
  ["plans", "one", "unlimited"],
  ["file", "fileSize", "fileSize"],
  ["changes", "five", "five"],
  ["bulk", "no", "yes"],
  ["scans", "freeScans", "orbitScans"],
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

const questions = ["planning", "ai", "trial", "payment", "methods", "cancel", "refund", "files", "style"] as const;
const heading = "text-balance text-3xl font-black tracking-tight sm:text-4xl md:text-5xl";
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
            <strong className="text-2xl font-black tracking-tight sm:text-3xl">{t("price")}</strong>
            <span className="text-sm sm:text-base">{t("period")}</span>
          </p>
          <p className="mt-1 text-sm leading-6 text-white/85">{t("renewal")}</p>
          <p className="mt-4 font-bold text-brand-teal sm:mt-5">{t("trial")}</p>
          <p className="mt-1 text-pretty text-sm leading-5 text-white/90 sm:leading-6">{t("availability")}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 sm:mt-6">
            <a href={orbitUrl} className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand-teal px-5 py-3 text-center text-sm font-bold text-[#102825] sm:text-base transition-colors hover:bg-white focus-visible:outline-white">
              {t("open")}<ArrowRight aria-hidden="true" weight="bold" size={20} className="shrink-0" />
            </a>
            <a href="#compare" className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-white">
              {t("compareLink")}<ArrowDown aria-hidden="true" weight="bold" size={18} />
            </a>
          </div>
        </div>
      </header>

      <section className="mt-14 px-2 md:mt-20">
        <h2 className={heading}>{t("features")}</h2>
        <div className="mt-7 grid gap-8 md:grid-cols-3 md:gap-5">
          {features.map((id) => (
            <div key={id}>
              <CharacterScene src={`/images/orbit/${id}.svg`} version={id === "focus" ? 3 : 2} alt="" width={360} height={180} className="w-full rounded-3xl" />
              <h3 className="mt-5 text-2xl font-bold tracking-tight">{t(`${id}.title`)}</h3>
              <p className="mt-2 max-w-prose text-pretty leading-7 text-site-muted">{t(`${id}.body`)}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-2">
        <section id="compare" className="mt-16 scroll-mt-24 md:mt-24">
          <h2 id="compare-title" className={heading}>{t("comparison")}</h2>
          <table aria-labelledby="compare-title" className="mt-8 w-full table-fixed text-center text-sm [overflow-wrap:anywhere] max-[360px]:text-[13px] sm:text-base">
            <thead className="sticky top-[var(--header-height)] z-10 bg-site-bg shadow-[0_1px_var(--site-border)]">
              <tr>
                <th scope="col" className="w-[46%] py-4 text-left sm:w-1/2">{t("feature")}</th>
                <th scope="col" className="px-1 py-4">{t("free")}</th>
                <th scope="col" className="rounded-t-2xl bg-brand-soft px-1 py-4 text-brand-strong">{nav("orbit")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([key, free, paid]) => (
                <tr key={key} className="border-t border-site-border last:[&>td:last-child]:rounded-b-2xl">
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
                      ) : t(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-16 md:mt-24">
          <h2 className={heading}>{t("billing")}</h2>
          <div className="mt-8 divide-y divide-site-border border-y border-site-border">
            {questions.map((id) => (
              <FAQItem key={id} group="orbit-faq" item={id} question={t(`questions.${id}.question`)} answer={t(`questions.${id}.answer`)}>
                {id === "refund" && <a className={textLink} href="https://paddle.net/">{t("support")}</a>}
              </FAQItem>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 text-sm">
            <Link className={textLink} href={`/${locale}/wiki/terms`}>{nav("terms")}</Link>
            <Link className={textLink} href={`/${locale}/wiki/privacy`}>{nav("privacy")}</Link>
            <a className={textLink} href="https://www.paddle.com/legal/refund-policy">{nav("refunds")}</a>
          </div>
          <a href={orbitUrl} className="mt-6 inline-flex min-h-13 items-center gap-2 rounded-2xl bg-site-text px-5 py-3 text-center text-sm font-bold text-site-bg sm:text-base">
            {t("open")}<ArrowRight aria-hidden="true" weight="bold" size={20} className="shrink-0" />
          </a>
        </section>
      </div>
    </article>
  );
}
