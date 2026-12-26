"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowCounterClockwise, ArrowsLeftRight } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { addDays, getDateKey } from "@/lib/demo-schedule";
import type { useScheduleDay } from "./useScheduleDay";
import { LessonCard, resolveLessonAppearance } from "./LessonCard";
import styles from "./FloatingSchedule.module.css";
import { BreakCard } from "@/components/ui/BreakCard";

const weekKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export function FloatingSchedule({ schedule, repeat }: { schedule: ReturnType<typeof useScheduleDay>; repeat: number }) {
  const tHero = useTranslations("Hero.preview");
  const phone = useTranslations("Hero.phone");
  const settings = useTranslations("Features.ui");
  const timeline = useTranslations("Features.schedule");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const { clock, selected, day, week, automatic, choose, lessons, breakEnd, pause, duration } = schedule;

  if (!clock || !selected) {
    return <div className="mx-auto min-h-[420px] w-full max-w-[460px] [@media(scripting:none)]:hidden" />;
  }

  const todayKey = getDateKey(clock);
  const month = selected.toLocaleString(locale, { month: "long" });
  const monthLabel = `${month.charAt(0).toUpperCase()}${month.slice(1)} ${selected.getFullYear()}`;
  const weekLabel = settings("week", { number: week + 1 });
  const nextWeek = (week + 1) % repeat;
  const last = lessons.at(-1);
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0.82, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.18,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="@container/week relative mx-auto w-full max-w-[460px]"
    >
      <div className="overflow-hidden rounded-[28px] border border-zinc-200 bg-zinc-100 shadow-[0_24px_60px_-30px_rgba(15,23,42,.45)] dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-[0_24px_60px_-30px_rgba(0,0,0,.9)]">
        <div className="border-b border-zinc-200 bg-white px-3 pb-2 pt-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex min-h-8 items-center justify-between gap-2">
            {repeat > 1 ? (
              <button type="button" onClick={() => choose(addDays(selected, (nextWeek - week) * 7))}
                aria-label={phone("switchWeek", { current: weekLabel, next: nextWeek + 1 })}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-blue-50 px-2 text-[13px] font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-200 dark:hover:bg-blue-900">
                {weekLabel}<ArrowsLeftRight size={16} weight="bold" aria-hidden="true" />
              </button>
            ) : <span className="text-[13px] font-bold text-zinc-900 dark:text-white">{tHero("scheduleName")}</span>}
            <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
              <span className="min-w-0 text-balance text-right text-[15px] font-extrabold leading-5 tracking-[-0.25px] text-zinc-900 dark:text-white sm:text-[17px] sm:leading-[22px]">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => choose(null)}
                disabled={automatic}
                aria-label={tHero("resetDay")}
                title={tHero("resetDay")}
                className={`flex h-11 w-11 shrink-0 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  automatic
                    ? "cursor-default text-zinc-300 dark:text-zinc-700"
                    : "text-[#3B82F6] hover:text-[#2563EB]"
                }`}
              >
                <ArrowCounterClockwise size={17} weight="bold" />
              </button>
            </div>
          </div>

          <div className="pt-1.5">
            <div className={`${styles.days} rounded-[15px] border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900`}>
              {weekKeys.map((key, index) => {
                const date = addDays(selected, index - day);
                const isSelected = index === day;
                const isToday = getDateKey(date) === todayKey;

                return (
                  <button
                    key={getDateKey(date)}
                    type="button"
                    onClick={() => choose(date)}
                    aria-label={`${tHero(`days.${key}`)} ${date.toLocaleDateString(locale, { dateStyle: "long" })}`}
                    aria-current={isToday ? "date" : undefined}
                    aria-pressed={isSelected}
                    className={`relative flex h-11 min-w-0 flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      isSelected
                        ? "bg-[#2563EB] text-white"
                        : isToday
                          ? "bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#60A5FA]"
                          : "text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase leading-3 tracking-[.25px]">
                      {tHero(`days.${key}`)}
                    </span>
                    <span
                      className={`text-[15px] font-extrabold leading-[18px] ${
                        isSelected
                          ? "text-white"
                          : isToday
                            ? "text-[#1D4ED8] dark:text-[#60A5FA]"
                            : "text-zinc-900 dark:text-white"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {isToday && (
                      <span
                        className={`absolute bottom-0.5 h-[3px] w-[3px] rounded-full ${
                          isSelected ? "bg-white" : "bg-[#3B82F6]"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {last && (
          <div className={styles.timeline} role="status" aria-atomic="true">
            <div className={styles.times}>
              <span>{timeline("starts")}<b>{lessons[0].timeStart}</b></span>
              {pause > 0 && <span>{timeline("gap")}<b>{settings("minutes", { count: pause })}</b></span>}
              <span>{timeline("ends")}<b key={last.timeEnd}>{last.timeEnd}</b></span>
            </div>
            <div className={styles.track} aria-hidden="true">
              {lessons.map((lesson, index) => (
                <i key={index} style={{
                  background: resolveLessonAppearance(lesson).gradientColors[0],
                  transform: `scaleX(${lessons.length * duration / (lessons.length * duration + pause)})`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div className={`relative p-4 ${last ? "min-h-[306px]" : "min-h-[394px]"}`}>
          <motion.div
            key={getDateKey(selected)}
            initial={reduceMotion ? false : { opacity: 0.82, y: 7 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex w-full flex-col"
          >
            {lessons.length === 0 && (
              <div className="flex min-h-[358px] flex-col items-center justify-center text-center">
                <p className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
                  {tHero("emptyTitle")}
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {tHero("emptyHint")}
                </p>
              </div>
            )}

            {lessons.map((lesson, index) => (
              <div key={lesson.id} className="flex w-full flex-col">
                <LessonCard lesson={lesson} className={index === lessons.length - 1 ? "mb-0" : ""} />
                {pause > 0 && index === 0 && (
                  <BreakCard
                    isVisible
                    isBreakNow={breakEnd !== null}
                    endMinute={breakEnd ?? 0}
                    label={tHero("breakLabel")}
                    durationLabel={phone("break", { minutes: pause })}
                    gradientColors={resolveLessonAppearance(lesson).gradientColors}
                  />
                )}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
