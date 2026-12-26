import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { APP_URL } from "@/lib/site";
import { PenNumber, WeeksSketch } from "./GuideSketches";
import { PhysicsTask } from "./ExampleTasks";
import { CurrentWeek, NextClass } from "./NextClass";
import { ChoiceStrip } from "./ChoiceStrip";
import styles from "./WhyPlanIt.module.css";

function Answer({ id, children }: { id: "next" | "week" | "task"; children: ReactNode }) {
  const t = useTranslations("Why");
  const platforms = useTranslations("Platforms");
  return (
    <li className={styles.answer}>
      <h3 className={styles.question}>{t(`${id}.question`)}</h3>
      <div aria-hidden={id === "task" ? undefined : true} data-ink="" className={styles.sketch}>{children}</div>
      <p className="text-pretty leading-7 text-site-muted">{t(`${id}.answer`, { platforms: platforms("mobile") })}</p>
    </li>
  );
}

export function WhyPlanIt() {
  const t = useTranslations("Why");
  const cards = useTranslations("DecorativeCards");
  const examples = useTranslations("Hero.examples");
  const nav = useTranslations("Navigation");
  const locale = useLocale();
  const physics = cards.raw("subjects")[3];

  return (
    <section id="why" aria-labelledby="why-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 pb-10 pt-12 md:pb-14 md:pt-16">
      <h2 id="why-title" tabIndex={-1} className="max-w-4xl text-balance text-3xl font-black tracking-tight md:text-5xl">{t("title")}</h2>
      <ul className={styles.answers}>
        <Answer id="next">
          <NextClass />
        </Answer>
        <Answer id="week">
          <CurrentWeek><WeeksSketch current /></CurrentWeek>
        </Answer>
        <Answer id="task">
          <PhysicsTask className={`ink-drop ${styles.task}`}>
            <span><strong>{physics}</strong><span>{examples("lab.first")}</span></span>
            <b>{examples("lab.day")}</b>
          </PhysicsTask>
        </Answer>
      </ul>
      <div className={styles.start}>
        <h3 className="text-balance text-3xl font-black leading-tight tracking-tight lg:text-4xl">{t("steps.title")}</h3>
        <ChoiceStrip name="schedule-source" legend={t("steps.method")} controls="start-steps" choices={[
          { value: "scan", label: t("steps.scan.label") },
          { value: "code", label: t("steps.code.label") },
          { value: "create", label: t("steps.create.label") },
        ]} />
        <div id="start-steps" aria-live="polite" aria-atomic="true" className={`taped ${styles.notebook}`}>
          {(["scan", "code", "create"] as const).map(method => (
            <div key={method} data-method={method}>
              <h4>{t(`steps.${method}.label`)}</h4>
              <ol className={styles.steps}>
                {(["open", "add", "check"] as const).map((step, index) => (
                  <li key={step}><PenNumber number={index + 1} /><span>{t(`steps.${method}.${step}`)}</span></li>
                ))}
              </ol>
              <p>{t(`steps.${method}.note`)}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={APP_URL} className="planit-press inline-flex min-h-12 items-center gap-2 rounded-[14px] bg-site-text px-5 py-3 font-bold text-site-bg">
            {t("steps.action")}<ArrowRight size={18} weight="bold" aria-hidden="true" />
          </a>
          <Link href={`/${locale}/getting-started`} className="inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">{nav("gettingStarted")}</Link>
        </div>
      </div>
    </section>
  );
}
