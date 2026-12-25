import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { APP_URL } from "@/lib/site";
import { PenNumber, WeeksSketch } from "./GuideSketches";
import { LessonCard } from "./LessonCard";
import styles from "./WhyPlanIt.module.css";

function Answer({ id, children }: { id: "next" | "week" | "task"; children: ReactNode }) {
  const t = useTranslations("Why");
  return (
    <li className={styles.answer}>
      <h3 className={styles.question}>{t(`${id}.question`)}</h3>
      <div aria-hidden="true" data-ink="" className={styles.sketch}>{children}</div>
      <p className="text-pretty leading-7 text-site-muted">{t(`${id}.answer`)}</p>
    </li>
  );
}

export function WhyPlanIt() {
  const t = useTranslations("Why");
  const cards = useTranslations("DecorativeCards");
  const examples = useTranslations("Hero.examples");
  const platforms = useTranslations("Platforms");
  const nav = useTranslations("Navigation");
  const locale = useLocale();
  const physics = cards.raw("subjects")[3];

  return (
    <section id="why" aria-labelledby="why-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 pb-10 pt-12 md:pb-14 md:pt-16">
      <h2 id="why-title" className="max-w-4xl text-balance text-3xl font-black tracking-tight md:text-5xl">{t("title")}</h2>
      <ul className={styles.answers}>
        <Answer id="next">
          <LessonCard className="ink-drop mb-0" lesson={{
            id: "why-next", subjectIndex: 2, timeStart: "10:40", timeEnd: "12:10", displayRoom: "305",
            subjectName: cards.raw("subjects")[2], displayType: cards.raw("types")[1], teacherName: cards.raw("teachers")[1],
          }} />
        </Answer>
        <Answer id="week">
          <WeeksSketch />
        </Answer>
        <Answer id="task">
          <div className={`ink-drop ${styles.task}`}>
            <i />
            <span><strong>{physics}</strong>{examples("lab.first")}</span>
            <b>{examples("lab.day")}</b>
          </div>
        </Answer>
      </ul>
      <div className={styles.start}>
        <h3 className="text-balance text-2xl font-black tracking-tight md:text-3xl">{t("steps.title")}</h3>
        <ol data-ink="" className={styles.steps}>
          {(["open", "add", "check"] as const).map((step, index) => (
            <li key={step}><PenNumber number={index + 1} /><span>{t(`steps.${step}`)}</span></li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={APP_URL} className="planit-press inline-flex min-h-12 items-center gap-2 rounded-[14px] bg-site-text px-5 py-3 font-bold text-site-bg">
            {t("steps.action")}<ArrowRight size={18} weight="bold" aria-hidden="true" />
          </a>
          <Link href={`/${locale}/getting-started`} className="inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4">{nav("gettingStarted")}</Link>
          <p className="basis-full text-pretty text-sm leading-6 text-site-muted">{t("steps.note", { platforms: platforms("mobile") })}</p>
        </div>
      </div>
    </section>
  );
}
