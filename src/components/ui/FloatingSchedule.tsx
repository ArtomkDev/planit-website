"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowCounterClockwise, Paperclip } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";
import { LessonCard, type LessonData } from "@/components/ui/LessonCard";
import { BreakCard } from "@/components/ui/BreakCard";
import {
  heroLessons,
  type HeroLessonId,
  type HeroLessonText,
} from "@/lib/lesson-catalog";

const weekKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const typicalStartSeconds = (10 * 60 + 15) * 60;

const timeSlots = [
  { start: "09:00", end: "10:30", startMins: 540, endMins: 630 },
  { start: "10:40", end: "12:10", startMins: 640, endMins: 730 },
  { start: "12:20", end: "13:50", startMins: 740, endMins: 830 },
];

interface GeneratedLesson {
  id: string;
  subjectIndex: number;
  subjectName: string;
  displayType: string;
  displayRoom: string;
  teacherName: string;
  timeStart: string;
  timeEnd: string;
  startMins: number;
  endMins: number;
}

interface DaySchedule {
  dayIndex: number;
  lessons: GeneratedLesson[];
}

type LocalizedContent = Record<HeroLessonId, HeroLessonText>;

interface DaySelection {
  dayIndex: number;
  todayKey: string;
  weekStartKey: string;
}

type ScheduleNotice = "afterHoursNotice" | "weekendNotice";

interface TypicalTime {
  startedAt: number;
  todayKey: string;
}

function getWeekStart(date: Date) {
  const weekStart = new Date(date);
  const dayIndex = (weekStart.getDay() + 6) % 7;
  weekStart.setHours(12, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - dayIndex);
  return weekStart;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateFromKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function getWeekDates(weekStartKey: string) {
  if (!weekStartKey) return [];

  const weekStart = getDateFromKey(weekStartKey);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });
}

function hashString(value: string) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createSeededRandom(seed: number) {
  let state = seed || 1;

  return () => {
    state = Math.imul(state ^ (state >>> 15), 1 | state);
    state ^= state + Math.imul(state ^ (state >>> 7), 61 | state);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

function createSchedule(content: LocalizedContent, weekStartKey: string) {
  const random = createSeededRandom(hashString(weekStartKey));
  const generatedSchedule: DaySchedule[] = [];

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    let lessonCount = 0;

    if (dayIndex < 5) {
      lessonCount = 3;
    } else if (dayIndex === 5 && random() > 0.52) {
      lessonCount = random() > 0.55 ? 2 : 1;
    }

    const lessons: GeneratedLesson[] = [];
    const availableSubjectIndexes = heroLessons.map((_, index) => index);

    for (let lessonIndex = 0; lessonIndex < lessonCount; lessonIndex += 1) {
      const randomSubjectPosition = Math.floor(
        random() * availableSubjectIndexes.length,
      );
      const [subjectIndex] = availableSubjectIndexes.splice(
        randomSubjectPosition,
        1,
      );
      const text = content[heroLessons[subjectIndex].id];
      const session =
        text.sessions[Math.floor(random() * text.sessions.length)];
      const timeSlot = timeSlots[lessonIndex];

      lessons.push({
        id: `${weekStartKey}-day${dayIndex}-lesson${lessonIndex}`,
        subjectIndex,
        subjectName: text.subject,
        displayType: session.type,
        displayRoom: session.room,
        teacherName: text.teacher,
        timeStart: timeSlot.start,
        timeEnd: timeSlot.end,
        startMins: timeSlot.startMins,
        endMins: timeSlot.endMins,
      });
    }

    generatedSchedule.push({ dayIndex, lessons });
  }

  return generatedSchedule;
}

function getSecondsOfDay(clock: Date, simulation: TypicalTime | null) {
  if (simulation?.todayKey === getDateKey(clock)) {
    const elapsed = Math.max(0, Math.floor((clock.getTime() - simulation.startedAt) / 1_000));
    return Math.min(24 * 60 * 60 - 1, typicalStartSeconds + elapsed);
  }
  return clock.getHours() * 3_600 + clock.getMinutes() * 60 + clock.getSeconds();
}

function findAutomaticSelection(content: LocalizedContent, todayKey: string, currentMinutes: number) {
  const today = getDateFromKey(todayKey);
  const scheduleCache = new Map<string, DaySchedule[]>();
  let notice: ScheduleNotice | undefined;

  for (let offset = 0; offset < 21; offset += 1) {
    const candidateDate = new Date(today);
    candidateDate.setDate(today.getDate() + offset);

    const weekStartKey = getDateKey(getWeekStart(candidateDate));
    let schedule = scheduleCache.get(weekStartKey);

    if (!schedule) {
      schedule = createSchedule(content, weekStartKey);
      scheduleCache.set(weekStartKey, schedule);
    }

    const dayIndex = (candidateDate.getDay() + 6) % 7;
    const lessons = schedule[dayIndex]?.lessons ?? [];

    if (lessons.length === 0) {
      if (offset === 0) notice = "weekendNotice";
      continue;
    }
    if (offset === 0 && lessons.every((lesson) => lesson.endMins <= currentMinutes)) {
      notice = "afterHoursNotice";
      continue;
    }

    return {
      dayIndex,
      todayKey,
      weekStartKey,
      notice,
    };
  }

  return {
    dayIndex: (today.getDay() + 6) % 7,
    todayKey,
    weekStartKey: getDateKey(getWeekStart(today)),
    notice,
  };
}

export function FloatingSchedule() {
  const tHero = useTranslations("Hero.preview");
  const tCards = useTranslations("DecorativeCards");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const scheduleId = useId();
  const localizedContent = useMemo(
    () => tCards.raw("hero") as LocalizedContent,
    [tCards],
  );
  const dayAriaFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    [locale],
  );
  const [clock, setClock] = useState<Date | null>(null);
  const [manualSelection, setManualSelection] = useState<DaySelection | null>(
    null,
  );
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [allBreaksVisible, setAllBreaksVisible] = useState(false);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [simulation, setSimulation] = useState<TypicalTime | null>(null);

  useEffect(() => {
    let disposed = false;
    let timeoutId: number | undefined;
    let frameId: number | undefined;

    const scheduleNextTick = () => {
      if (disposed) return;
      frameId = undefined;
      const now = Date.now();
      const nextClock = new Date(now);
      setClock(nextClock);
      const seconds = getSecondsOfDay(nextClock, simulation);
      const minutes = Math.floor(seconds / 60);
      const isBreakActive = timeSlots.some((slot, index) => {
        const nextSlot = timeSlots[index + 1];
        return nextSlot && minutes >= slot.endMins && minutes < nextSlot.startMins;
      });
      const milliseconds = nextClock.getMilliseconds();
      const untilRealMinute = (60 - nextClock.getSeconds()) * 1_000 - milliseconds;
      const untilPreviewTick = (isBreakActive ? 1 : 60 - seconds % 60) * 1_000 - milliseconds;
      const delay = Math.max(100, Math.min(untilRealMinute, untilPreviewTick));
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(scheduleNextTick, delay);
    };

    const handleVisibilityChange = () => {
      if (disposed || document.hidden) return;
      if (frameId !== undefined) {
        window.cancelAnimationFrame(frameId);
        frameId = undefined;
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
      scheduleNextTick();
    };

    frameId = window.requestAnimationFrame(scheduleNextTick);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      if (frameId !== undefined) window.cancelAnimationFrame(frameId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [simulation]);

  useEffect(() => {
    if (!allBreaksVisible) return;
    const timer = window.setTimeout(() => setAllBreaksVisible(false), 5_000);
    return () => window.clearTimeout(timer);
  }, [allBreaksVisible]);

  const todayKey = clock ? getDateKey(clock) : "";
  const realMinutes = clock ? clock.getHours() * 60 + clock.getMinutes() : 0;
  const automaticSelection = useMemo(
    () => (todayKey ? findAutomaticSelection(localizedContent, todayKey, realMinutes) : null),
    [todayKey, realMinutes, localizedContent],
  );
  const activeManualSelection =
    manualSelection?.todayKey === todayKey ? manualSelection : null;
  const activeSelection = activeManualSelection ?? automaticSelection;
  const weekStartKey = activeSelection?.weekStartKey ?? "";
  const weekDates = useMemo(() => getWeekDates(weekStartKey), [weekStartKey]);
  const schedule = useMemo(
    () => (weekStartKey ? createSchedule(localizedContent, weekStartKey) : []),
    [localizedContent, weekStartKey],
  );

  if (!clock || !automaticSelection || !activeSelection || weekDates.length === 0) {
    return (
      <div className="relative mx-auto min-h-[528px] w-full max-w-[460px] opacity-0" />
    );
  }

  const selectedDayIndex = activeSelection.dayIndex;
  const lessons = schedule[selectedDayIndex]?.lessons ?? [];
  const selectedDate = weekDates[selectedDayIndex];
  const notice = automaticSelection.notice;
  const simulateTypicalTime = Boolean(notice && simulation?.todayKey === todayKey);
  const currentSeconds = getSecondsOfDay(clock, simulateTypicalTime ? simulation : null);
  const currentMinutes = Math.floor(currentSeconds / 60);
  const isSelectedToday = getDateKey(selectedDate) === todayKey;
  const showLiveTime = simulateTypicalTime || isSelectedToday;
  const isAutomaticDate =
    selectedDayIndex === automaticSelection.dayIndex &&
    weekStartKey === automaticSelection.weekStartKey;
  const rawMonthLabel = new Intl.DateTimeFormat(
    locale === "uk" ? "uk-UA" : "en-US",
    { month: "long", year: "numeric" },
  ).format(selectedDate);
  const monthLabel =
    rawMonthLabel.charAt(0).toUpperCase() + rawMonthLabel.slice(1);
  let dayBreakIndex = -1;
  let isBreakNow = false;
  let breakDuration = 0;
  let breakTimeLeft = 0;

  if (lessons.length > 1) {
    if (showLiveTime) {
      dayBreakIndex = lessons.findIndex((lesson, index) => {
        const nextLesson = lessons[index + 1];
        return (
          Boolean(nextLesson) &&
          currentMinutes >= lesson.startMins &&
          currentMinutes < nextLesson.startMins
        );
      });

      if (dayBreakIndex === -1) {
        dayBreakIndex = lessons.findIndex(
          (lesson, index) =>
            index < lessons.length - 1 && lesson.startMins > currentMinutes,
        );
      }
    } else {
      dayBreakIndex = 0;
    }

    if (dayBreakIndex >= 0) {
      const lesson = lessons[dayBreakIndex];
      const nextLesson = lessons[dayBreakIndex + 1];
      isBreakNow =
        showLiveTime &&
        currentMinutes >= lesson.endMins &&
        currentMinutes < nextLesson.startMins;
      breakDuration = nextLesson.startMins - lesson.endMins;
      breakTimeLeft = nextLesson.startMins - currentMinutes;
    }
  }

  const breakCountdown = (() => {
    if (!isBreakNow || dayBreakIndex < 0) return null;
    const nextLesson = lessons[dayBreakIndex + 1];
    if (!nextLesson) return null;
    const remainingSeconds = Math.max(
      0,
      nextLesson.startMins * 60 - currentSeconds,
    );
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  })();

  const weekColumns = schedule.filter((day) => day.dayIndex < 5 || day.lessons.length > 0);
  const hasMultipleBreaks = lessons.length > 2;
  const sampleNotes = tHero.raw("sampleNotes") as string[];

  function selectDay(dayIndex: number) {
    if (dayIndex !== selectedDayIndex || viewMode !== "day") {
      setExpandedLessonId(null);
    }
    if (!schedule[dayIndex]?.lessons.length) setSimulation(null);
    setManualSelection({ dayIndex, todayKey, weekStartKey });
    setAllBreaksVisible(false);
    setViewMode("day");
  }

  function toggleTypicalTime() {
    if (simulateTypicalTime) {
      setSimulation(null);
      return;
    }
    if (!lessons.length) {
      setManualSelection(null);
      setExpandedLessonId(null);
      setAllBreaksVisible(false);
    }
    setSimulation({ startedAt: Math.floor(Date.now() / 1_000) * 1_000, todayKey });
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        delay: reduceMotion ? 0 : 0.25,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative mx-auto w-full max-w-[460px]"
    >
      <div className="overflow-hidden rounded-[28px] border border-zinc-200 bg-zinc-100 shadow-[0_24px_60px_-30px_rgba(15,23,42,.45)] dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-[0_24px_60px_-30px_rgba(0,0,0,.9)]">
        <div className="border-b border-zinc-200 bg-white px-3 pb-2 pt-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex min-h-8 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <div className="flex min-h-[30px] max-w-[140px] min-w-0 items-center rounded-[11px] border border-zinc-200 bg-zinc-50 px-2.5 dark:border-zinc-800 dark:bg-zinc-900">
                <span className="mr-2 h-2 w-2 shrink-0 rounded-full bg-[#3B82F6]" />
                <span className="truncate text-[13px] font-bold text-zinc-900 dark:text-white">
                  {tHero("scheduleName")}
                </span>
              </div>

              <div
                role="group"
                aria-label={tHero("viewModeLabel")}
                className="inline-flex shrink-0 items-center rounded-[11px] border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {(["day", "week"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={viewMode === mode}
                    onClick={() => {
                      if (mode !== viewMode) setExpandedLessonId(null);
                      setViewMode(mode);
                    }}
                    className={`min-h-[26px] rounded-[8px] px-2 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      viewMode === mode
                        ? "bg-[#2563EB] text-white"
                        : "text-site-muted hover:text-site-text"
                    }`}
                  >
                    {tHero(mode === "day" ? "viewDay" : "viewWeek")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-1">
              <span className="min-w-0 text-balance text-right text-[14px] font-extrabold leading-5 tracking-[-0.25px] text-zinc-900 dark:text-white sm:text-[16px] sm:leading-[22px]">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  setManualSelection(null);
                  setExpandedLessonId(null);
                  setAllBreaksVisible(false);
                  setViewMode("day");
                }}
                disabled={isAutomaticDate && viewMode === "day"}
                aria-label={tHero("resetDay")}
                title={tHero("resetDay")}
                className={`flex h-11 w-11 shrink-0 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  isAutomaticDate && viewMode === "day"
                    ? "cursor-default text-zinc-300 dark:text-zinc-700"
                    : "text-[#3B82F6] hover:text-[#2563EB]"
                }`}
              >
                <ArrowCounterClockwise size={17} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-1.5">
            <div className="grid grid-cols-7 gap-0.5 rounded-[15px] border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              {weekKeys.map((key, index) => {
                const date = weekDates[index];
                const isSelected = index === selectedDayIndex;
                const isToday = getDateKey(date) === todayKey;

                return (
                  <button
                    key={getDateKey(date)}
                    type="button"
                    onClick={() => selectDay(index)}
                    aria-label={dayAriaFormatter.format(date)}
                    aria-current={isToday ? "date" : undefined}
                    aria-pressed={isSelected}
                    className={`relative flex h-11 min-w-0 flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      isSelected
                        ? "bg-[#2563EB] text-white"
                        : isToday
                          ? "bg-[#3B82F6]/10 text-[#2563EB] dark:text-[#60A5FA]"
                          : "text-zinc-500 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span className="text-[8px] font-extrabold uppercase leading-[10px] tracking-[.25px]">
                      {tHero(`days.${key}`)}
                    </span>
                    <span
                      className={`text-[15px] font-extrabold leading-[18px] ${
                        isSelected
                          ? "text-white"
                          : isToday
                            ? "text-[#2563EB] dark:text-[#60A5FA]"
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

        <div className="relative min-h-[412px] overflow-x-clip p-4">
          <AnimatePresence mode="wait">
            {viewMode === "week" ? (
              <motion.div
                key={`week-${weekStartKey}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10 grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${weekColumns.length}, minmax(0, 1fr))`,
                }}
              >
                {weekColumns.map((day) => {
                  const date = weekDates[day.dayIndex];
                  const isSelected = day.dayIndex === selectedDayIndex;
                  const isToday = getDateKey(date) === todayKey;

                  return (
                    <button
                      key={day.dayIndex}
                      type="button"
                      onClick={() => selectDay(day.dayIndex)}
                      aria-label={dayAriaFormatter.format(date)}
                      className={`flex min-h-[372px] min-w-0 flex-col gap-2 rounded-2xl border p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                        isSelected
                          ? "border-[#2563EB]/60 bg-[#2563EB]/5"
                          : "border-zinc-200/80 bg-white/80 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
                      }`}
                    >
                      <span className="flex items-center justify-between px-0.5 text-[10px] font-extrabold uppercase tracking-wide">
                        <span className={isToday ? "text-[#2563EB] dark:text-[#60A5FA]" : "text-site-muted"}>
                          {tHero(`days.${weekKeys[day.dayIndex]}`)}
                        </span>
                        <span className="tabular-nums text-site-text">{date.getDate()}</span>
                      </span>

                      <span className="flex flex-1 flex-col gap-1.5">
                        {timeSlots.map((slot, slotIdx) => {
                          const lesson = day.lessons[slotIdx];
                          if (!lesson) {
                            return (
                              <span
                                key={slot.start}
                                className="flex-1 rounded-xl border border-dashed border-zinc-200/70 dark:border-zinc-800/70"
                              />
                            );
                          }
                          const visual = heroLessons[lesson.subjectIndex];
                          return (
                            <span
                              key={lesson.id}
                              style={{
                                backgroundImage: `linear-gradient(135deg, ${visual.gradientColors[0]}, ${visual.gradientColors[1]})`,
                              }}
                              className="flex flex-1 flex-col justify-between overflow-hidden rounded-xl p-1.5 text-white shadow-sm"
                            >
                              <span className="text-[9px] font-bold tabular-nums opacity-90">
                                {lesson.timeStart}
                              </span>
                              <span className="line-clamp-2 text-[10px] font-extrabold leading-tight">
                                {lesson.subjectName}
                              </span>
                            </span>
                          );
                        })}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            ) : (
            <motion.div
              key={`${weekStartKey}-${selectedDayIndex}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{
                duration: reduceMotion ? 0 : 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 flex w-full flex-col"
            >
              {notice && (
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border border-site-border bg-site-surface px-2.5 py-1">
                  <span className="min-w-0 text-xs font-medium text-site-muted">{tHero(notice)}</span>
                  <button
                    type="button"
                    onClick={toggleTypicalTime}
                    className="min-h-8 shrink-0 cursor-pointer rounded-full border border-site-border bg-site-bg px-2.5 text-xs font-bold text-site-text transition-colors hover:border-site-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  >
                    {tHero(simulateTypicalTime ? "backToNow" : "previewTypicalDay")}
                  </button>
                </div>
              )}
              {lessons.length === 0 && (
                <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                  <p className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
                    {tHero("emptyTitle")}
                  </p>
                  <p className="mt-2 text-sm text-site-muted">
                    {tHero("emptyHint")}
                  </p>
                </div>
              )}

              {lessons.map((lesson, index) => {
                const isExpanded = expandedLessonId === lesson.id;
                const timeDescriptionId = `${scheduleId}-${lesson.id}-time`;
                const isActiveLesson =
                  showLiveTime &&
                  currentMinutes >= lesson.startMins &&
                  currentMinutes < lesson.endMins;
                const lessonTimeLeft = lesson.endMins - currentMinutes;
                const visual = heroLessons[lesson.subjectIndex];
                const gradientColors = [...visual.gradientColors];
                const mappedData: LessonData = {
                  id: lesson.id,
                  slotNumber: index + 1,
                  icon: visual.icon,
                  gradientColors,
                  subjectName: lesson.subjectName,
                  displayType: lesson.displayType,
                  displayRoom: lesson.displayRoom,
                  teacherName: lesson.teacherName,
                  timeStart: lesson.timeStart,
                  timeEnd: lesson.timeEnd,
                  isActive: isActiveLesson,
                  activeLabel: tHero("activeLabel"),
                  timeLeft: isActiveLesson
                    ? `${lessonTimeLeft} ${tHero("minutesLabel")}`
                    : undefined,
                };
                const nextLesson = lessons[index + 1];
                const showBreak =
                  Boolean(nextLesson) &&
                  (allBreaksVisible || index === dayBreakIndex);
                const breakIsCurrent =
                  index === dayBreakIndex && isBreakNow;
                const slotBreakDuration = nextLesson
                  ? nextLesson.startMins - lesson.endMins
                  : breakDuration;

                return (
                  <div key={lesson.id} className="flex w-full flex-col">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={`${lesson.subjectName} — ${tHero("toggleDetails")}`}
                      aria-describedby={timeDescriptionId}
                      onClick={() => setExpandedLessonId((id) => id === lesson.id ? null : lesson.id)}
                      className={`w-full cursor-pointer rounded-[18px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-100 dark:focus-visible:ring-offset-zinc-950 ${index === lessons.length - 1 ? "" : "mb-2"}`}
                    >
                      <LessonCard lesson={mappedData} enable3D className="mb-0 cursor-pointer" />
                    </button>
                    <span id={timeDescriptionId} hidden>
                      {lesson.timeStart}–{lesson.timeEnd}
                      {mappedData.timeLeft && ` · ${mappedData.activeLabel} ${mappedData.timeLeft}`}
                    </span>
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mx-1 mt-1 mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-site-border bg-site-surface px-2.5 py-2 text-xs text-site-muted">
                            <span>{lesson.displayType} · {lesson.displayRoom}</span>
                            <span>{lesson.teacherName}</span>
                            <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-site-bg px-2 py-1 font-medium text-site-text">
                              <Paperclip size={14} aria-hidden="true" className="shrink-0" />
                              <span>{tHero("sampleNoteLabel")}: {sampleNotes[index % sampleNotes.length]}</span>
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {nextLesson && (
                      <BreakCard
                        isVisible={showBreak}
                        isBreakNow={breakIsCurrent}
                        durationMinutes={slotBreakDuration}
                        timeRange={`${lesson.timeEnd} – ${nextLesson.timeStart}`}
                        timeLeft={
                          breakIsCurrent
                            ? (breakCountdown ?? `${breakTimeLeft} ${tHero("minutesLabel")}`)
                            : null
                        }
                        label={tHero("breakLabel")}
                        leftLabel={tHero("activeLabel")}
                        minutesLabel={tHero("minutesLabel")}
                        gradientColors={gradientColors}
                        className={simulateTypicalTime && isActiveLesson && index === dayBreakIndex
                          ? "[&>*]:border-site-border-strong"
                          : undefined}
                        onClick={
                          hasMultipleBreaks
                            ? () => setAllBreaksVisible((visible) => !visible)
                            : undefined
                        }
                        expanded={hasMultipleBreaks ? allBreaksVisible : undefined}
                        ariaLabel={hasMultipleBreaks ? tHero("toggleBreaks") : undefined}
                      />
                    )}
                  </div>
                );
              })}
            </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
