"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  addDays, classState, cycleDay, defaultRepeat, exampleEndTimes, getDateKey,
  minutesOfDay, nextStudyDay, slots, type Slots,
} from "@/lib/demo-schedule";

// Wake on the next minute boundary, even if the page opened at :59.
export function useLocalClock(interval: 1000 | 60000, onResume?: () => void) {
  const [clock, setClock] = useState<Date | null>(null);
  useEffect(() => {
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      setClock(now);
      timer = window.setTimeout(tick, interval - now.getTime() % interval);
    }
    function resume() {
      if (!document.hidden) onResume?.();
      tick();
    }
    tick();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [interval, onResume]);
  return clock;
}

export function useScheduleDay(times: Slots = slots, repeat = defaultRepeat) {
  const cards = useTranslations("DecorativeCards");
  const preview = useTranslations("Hero.preview");
  const [manual, setManual] = useState<{ date: Date; today: number } | null>(null);
  const reset = useCallback(() => setManual(null), []);
  const clock = useLocalClock(60000, reset);
  const today = clock ? addDays(clock, 0).getTime() : 0;
  const home = clock ? nextStudyDay(clock, day => exampleEndTimes(day, times, repeat), repeat) : null;
  const automatic = manual?.today !== today;
  const selected = automatic ? home : manual.date;
  function choose(date: Date | null) {
    setManual(date && date.getTime() !== home?.getTime() ? { date, today } : null);
  }
  // A stable Monday is visible during prerendering and without scripting.
  const date = selected ?? new Date(2026, 8, 7, 12);
  const { day, week, entries } = cycleDay(date, repeat);
  const lessons = entries.map(([subject, type, teacher, slot, room]) => {
    const time = times[slot];
    const state = classState(time, date, clock);
    return {
      ...state,
      id: `class-${getDateKey(date)}-${slot}`,
      subjectIndex: subject,
      subjectName: cards.raw("subjects")[subject] as string,
      displayType: cards.raw("types")[type] as string,
      teacherName: cards.raw("teachers")[teacher] as string,
      displayRoom: room,
      timeStart: time.start,
      timeEnd: time.end,
      timeLeft: state.remaining ? preview("activeLabel", { minutes: state.remaining }) : undefined,
    };
  });
  const first = entries[0] && times[entries[0][3]];
  const second = entries[1] && times[entries[1][3]];
  const pause = second ? second.startMins - first.endMins : 0;
  const breakEnd = clock && second && getDateKey(date) === getDateKey(clock)
    && minutesOfDay(clock) >= first.endMins && minutesOfDay(clock) < second.startMins ? second.startMins : null;

  const duration = times[0].endMins - times[0].startMins;
  return { clock, date, selected, choose, automatic, day, week, lessons, pause, breakEnd, duration };
}
