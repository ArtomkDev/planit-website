type Timing = { start: number; duration: number; pause: number };

export function makeSlots({ start, duration, pause }: Timing) {
  const format = (minutes: number) =>
    String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  return Array.from({ length: 3 }, (_, index) => {
    const startMins = start + index * (duration + pause);
    const endMins = startMins + duration;
    return { startMins, endMins, start: format(startMins), end: format(endMins) };
  });
}

export type Slots = ReturnType<typeof makeSlots>;

export function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// [subject, type, teacher, slot, room]. Both views read the same day of the two-week cycle.
type Entry = [subject: number, type: number, teacher: number, slot: 0 | 1 | 2, room: string];
export const defaultRepeat = 2;
export const pause = 10;
export const slots = makeSlots({ start: 540, duration: 90, pause });
const weeks: Entry[][][] = [
  [
    [[0, 0, 0, 0, "204"], [2, 1, 1, 1, "305"]],
    [[1, 2, 2, 0, "118"], [6, 1, 6, 1, "210"]],
    [[3, 0, 3, 0, "112"], [4, 2, 4, 1, "208"]],
    [[10, 0, 10, 1, "301"], [1, 0, 2, 2, "118"]],
    [[5, 0, 5, 1, "204"], [0, 1, 0, 2, "112"]],
    [], [],
  ],
  [
    [[6, 1, 6, 1, "210"], [0, 1, 0, 2, "112"]],
    [[2, 1, 1, 1, "305"], [1, 0, 2, 2, "118"]],
    [[3, 2, 3, 1, "208"], [10, 0, 10, 2, "301"]],
    [[4, 0, 4, 0, "204"], [5, 3, 5, 1, "112"]],
    [[0, 0, 0, 0, "204"], [6, 1, 6, 1, "210"]],
    [], [],
  ],
  // Optional longer cycles in the settings demo.
  [
    [[3, 0, 3, 0, "112"], [0, 1, 0, 1, "204"]],
    [[5, 0, 5, 1, "204"], [2, 1, 1, 2, "305"]],
    [[1, 0, 2, 0, "118"], [4, 2, 4, 1, "208"]],
    [[6, 1, 6, 1, "210"], [10, 0, 10, 2, "301"]],
    [[4, 0, 4, 0, "204"], [1, 2, 2, 1, "118"]],
    [], [],
  ],
  [
    [[2, 1, 1, 1, "305"], [6, 1, 6, 2, "210"]],
    [[1, 0, 2, 0, "118"], [10, 0, 10, 1, "301"]],
    [[0, 1, 0, 0, "204"], [5, 0, 5, 1, "112"]],
    [[3, 2, 3, 1, "208"], [4, 0, 4, 2, "204"]],
    [[5, 3, 5, 0, "112"], [0, 0, 0, 1, "204"]],
    [], [],
  ],
];

// The two example weeks repeat from the first Monday of the autumn term.
// Use calendar days, not elapsed hours, at daylight-saving changes.
export function cycleDay(date: Date, repeat = defaultRepeat) {
  const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const weeksSinceStart = Math.floor((midnight - Date.UTC(2026, 8, 7)) / (7 * 86400000));
  const week = ((weeksSinceStart % repeat) + repeat) % repeat;
  const day = (date.getDay() + 6) % 7;
  return { day, week, entries: weeks[week][day] };
}

export function addDays(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
}

export function minutesOfDay(now: Date) {
  return now.getHours() * 60 + now.getMinutes();
}

// PlanIt's getInitialScheduleDate includes the same weekday in the next cycle.
export function nextStudyDay(now: Date, endTimes: (date: Date) => number[], repeat = defaultRepeat) {
  const minutes = minutesOfDay(now);
  for (let offset = 0; offset <= repeat * 7; offset++) {
    const date = addDays(now, offset);
    if (endTimes(date).some(end => offset > 0 || end > minutes)) return date;
  }
  return addDays(now, 0);
}

export function exampleEndTimes(date: Date, times = slots, repeat = defaultRepeat) {
  return cycleDay(date, repeat).entries.map(entry => times[entry[3]].endMins);
}

export function classState(slot: Pick<Slots[number], "startMins" | "endMins">, date: Date, now: Date | null) {
  if (!now) return {};
  const today = addDays(now, 0).getTime();
  const target = addDays(date, 0).getTime();
  const minutes = minutesOfDay(now);
  const isActive = target === today && minutes >= slot.startMins && minutes < slot.endMins;
  return {
    isActive,
    isPast: target < today || (target === today && minutes >= slot.endMins),
    remaining: isActive ? slot.endMins - minutes : undefined,
    progress: isActive ? (minutes - slot.startMins) / (slot.endMins - slot.startMins) : undefined,
  };
}
