"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, ArrowsDownUp, ArrowCounterClockwise, BookOpen, Clock, MapPin, PencilLine } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { OrbitBrandLogo } from "./BrandIcons";
import { ChoiceStrip } from "./ChoiceStrip";
import styles from "./OrbitPlan.module.css";

function ScheduleChanges() {
  const t = useTranslations("Orbit.demo");
  const subjects = useTranslations("DecorativeCards").raw("subjects");
  return (
    <div className={styles.changes}>
      <div className="mb-4 flex flex-wrap justify-between gap-1 text-sm">
        <strong>{t("monday")}</strong>
        <span className="text-indigo-200">{t("sampleChanges")}</span>
      </div>
      <table aria-label={t("compare")} className="w-full table-fixed text-sm tabular-nums">
        <thead>
          <tr>
            <th scope="col" className="w-[43%] text-left">{t("change")}</th>
            <th scope="col">{t("current")}</th>
            <th scope="col">{t("incoming")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row"><MapPin size={18} weight="fill" aria-hidden="true" />{subjects[0]}<span>{t("room")}</span></th>
            <td>204</td>
            <td><ArrowRight aria-hidden="true" />310</td>
          </tr>
          <tr>
            <th scope="row"><Clock size={18} weight="fill" aria-hidden="true" />{subjects[2]}<span>{t("start")}</span></th>
            <td>10:40</td>
            <td><ArrowRight aria-hidden="true" />12:20</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-4 flex items-start gap-2 text-sm font-bold text-brand-teal">
        <OrbitBrandLogo className="size-5 shrink-0" />
        {t("review")}
      </p>
    </div>
  );
}

export function OrbitPlan() {
  const [moved, setMoved] = useState(false);
  const t = useTranslations("Orbit.demo");
  const orbit = useTranslations("Orbit");
  const reduced = useReducedMotion();
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 330, damping: 32 };
  const Action = moved ? ArrowCounterClockwise : ArrowsDownUp;
  return (
    <section id="orbit-plan" aria-labelledby="orbit-plan-title" className={styles.banner}>
      <div>
        <h2 id="orbit-plan-title" className="max-w-lg text-balance text-3xl font-black leading-[1.06] tracking-tight lg:text-5xl">
          {t("title")}
        </h2>
        <p className="mt-3 max-w-md text-pretty font-medium text-site-muted lg:text-lg">
          {t("body")}
        </p>
      </div>
      <div className={styles.planner} data-demo="orbit">
        <ChoiceStrip
          name="orbit-example" legend={t("examples")} controls="orbit-scenarios"
          choices={[{ value: "timeline", label: t("plan") }, { value: "changes", label: t("compare") }]}
        />
        <div id="orbit-scenarios" className={styles.scenarios}>
          <div className={styles.plan}>
            <div className="mb-4 flex items-center justify-between gap-2 text-sm">
              <strong>{t("day")}</strong>
              <span className="text-indigo-200">{t("sample")}</span>
            </div>
            <div className={styles.timeline} aria-hidden="true">
              {["14:00", "15:00", "16:00"].map(time => (
                <div key={time} className={styles.hour}>
                  <span>{time}</span>
                  <span>{t("free")}</span>
                </div>
              ))}
              <motion.div initial={false} animate={{ y: moved ? "100%" : "0%" }} transition={transition} className={styles.blocks}>
                <div className={styles.lesson}><BookOpen weight="fill" size={21} />{t("lesson")}</div>
                <div className={styles.task}><PencilLine weight="fill" size={21} />{t("task")}</div>
              </motion.div>
            </div>
            <p role="status" className="mt-2 flex min-h-10 items-center gap-2 text-sm font-bold text-brand-teal">
              <OrbitBrandLogo className="size-5 shrink-0" />
              {t(moved ? "after" : "before")}
            </p>
            <button data-requires-script="" type="button" onClick={() => setMoved(!moved)}
              className="planit-press mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-teal px-3 py-2 text-sm font-extrabold text-[#102825] transition-colors hover:bg-white focus-visible:outline-white lg:text-base">
              <Action weight="bold" size={18} className="shrink-0" aria-hidden="true" />{t(moved ? "reset" : "move")}
            </button>
          </div>
          <ScheduleChanges />
        </div>
      </div>
      <a className={styles.link} href="#compare">
        {orbit("compareLink")}
        <ArrowRight weight="bold" size={18} aria-hidden="true" />
      </a>
    </section>
  );
}
