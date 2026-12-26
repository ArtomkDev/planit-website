"use client";

import { LessonCard } from "./LessonCard";
import { cycleDay } from "@/lib/demo-schedule";
import { useLocalClock, useScheduleDay } from "./useScheduleDay";

// On a weekend the phone can already show Monday. The question here is
// about the current calendar week, even on a day with no classes.
export function CurrentWeek({ children }: { children: React.ReactNode }) {
  const clock = useLocalClock(60000);
  return <div data-current-week={clock ? cycleDay(clock).week + 1 : ""}>{children}</div>;
}

export function NextClass() {
  const { lessons } = useScheduleDay();
  const next = lessons.find(item => !item.isPast);
  return next ? <LessonCard className="ink-drop mb-0" lesson={next} /> : null;
}
