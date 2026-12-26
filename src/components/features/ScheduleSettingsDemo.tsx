"use client";

import { Bell, Check, CheckSquare, Stack } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import {
  type DemoRenderProps,
  DemoFrame,
  DemoTabs,
  QuickChoice,
  SettingRow,
  SettingsGroup,
} from "./DemoPrimitives";
import { makeSlots, slots as fallbackSlots } from "@/lib/demo-schedule";
import { FloatingSchedule } from "@/components/ui/FloatingSchedule";
import { useScheduleDay } from "@/components/ui/useScheduleDay";
import { resolveLessonAppearance } from "@/components/ui/LessonCard";
import styles from "./features.module.css";

const initialSettings = {
  start: "09:00",
  duration: "90",
  pause: "10",
  repeat: "2",
  reminder: "30",
  autoLink: true,
};

export function ScheduleSettingsDemo({ render }: DemoRenderProps) {
  const t = useTranslations("Features.ui");
  const week = useTranslations("Hero.preview");
  const [draft, setDraft] = useState(initialSettings);
  const [saved, setSaved] = useState(initialSettings);
  const [didSave, setDidSave] = useState(false);
  function update(patch: Partial<typeof draft>) {
    setDraft((value) => ({ ...value, ...patch }));
    setDidSave(false);
  }
  const [hours, minutes] = draft.start.split(":").map(Number);
  const start = hours * 60 + minutes;
  const duration = Number(draft.duration);
  const pause = Number(draft.pause);
  const id = useId();
  function minutesError(raw: string, min: number, max: number, range: "durationRange" | "pauseRange") {
    if (!raw) return t("minutesRequired");
    if (!Number.isInteger(Number(raw))) return t("minutesInteger");
    return Number(raw) < min || Number(raw) > max ? t(range) : undefined;
  }
  const durationError = minutesError(draft.duration, 5, 240, "durationRange");
  const pauseError = minutesError(draft.pause, 0, 120, "pauseRange");
  const crossesMidnight = !durationError && !pauseError && start + duration * 3 + pause * 2 >= 1440;
  const startError = !draft.start ? t("startRequired") : crossesMidnight ? t("invalidTiming") : undefined;
  const valid = !startError && !durationError && !pauseError;
  const slots = useMemo(() => valid ? makeSlots({ start, duration, pause }) : null, [valid, start, duration, pause]);
  const repeat = Number(draft.repeat);
  const schedule = useScheduleDay(slots ?? fallbackSlots, repeat);
  const preview = (
    <>
      <QuickChoice label={t("allBreaks")} title={week("breakLabel")} value={draft.pause} onChange={(pause) => update({ pause })}
        options={[5, 10, 20].map((count) => ({ id: String(count), label: t("minutes", { count }) }))} />
      <div data-demo="week" aria-hidden={!valid} inert={!valid}>
        <FloatingSchedule schedule={schedule} repeat={repeat} />
      </div>
    </>
  );
  const editor = (
    <DemoFrame
      title={t("scheduleSettings")}
      onReset={() => {
        setDraft(initialSettings);
        setSaved(initialSettings);
        setDidSave(false);
      }}
      status={didSave ? t("saved") : undefined}
      action={
        <>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setDraft(saved);
              setDidSave(false);
            }}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={!valid}
            onClick={() => {
              setSaved(draft);
              setDidSave(true);
            }}
          >
            {didSave && <Check size={18} />}
            {t(didSave ? "saved" : "save")}
          </button>
        </>
      }
    >
      <SettingsGroup title={t("timing")}>
        <label className={styles.field}>
          {t("dayStart")}
          <input
            type="time"
            className={styles.input}
            required
            aria-invalid={startError ? true : undefined}
            aria-describedby={startError ? `${id}-start` : undefined}
            value={draft.start}
            onChange={(event) => update({ start: event.target.value })}
          />
        </label>
        {startError && <p id={`${id}-start`} role="alert" className={styles.error}>{startError}</p>}
        <label className={styles.field}>
          {t("allDurations")}
          <input
            type="number"
            min={5}
            max={240}
            className={styles.input}
            required
            aria-invalid={durationError || crossesMidnight ? true : undefined}
            aria-describedby={durationError ? `${id}-duration` : crossesMidnight ? `${id}-start` : undefined}
            value={draft.duration}
            onChange={(event) => update({ duration: event.target.value })}
          />
        </label>
        {durationError && <p id={`${id}-duration`} role="alert" className={styles.error}>{durationError}</p>}
        <label className={styles.field}>
          {t("allBreaks")}
          <input
            type="number"
            min={0}
            max={120}
            className={styles.input}
            required
            aria-invalid={pauseError || crossesMidnight ? true : undefined}
            aria-describedby={pauseError ? `${id}-pause` : crossesMidnight ? `${id}-start` : undefined}
            value={draft.pause}
            onChange={(event) => update({ pause: event.target.value })}
          />
        </label>
        {pauseError && <p id={`${id}-pause`} role="alert" className={styles.error}>{pauseError}</p>}
      </SettingsGroup>
      <div className={styles.slotList} aria-live="polite">
        {slots?.map(({ start, end }, index) => {
          const lesson = schedule.lessons.find(item => item.timeStart === start);
          return (
            <div key={index} className={styles.slot}
              style={lesson ? { "--slot-color": resolveLessonAppearance(lesson).gradientColors[0] } as React.CSSProperties : undefined}>
              <span>{lesson?.subjectName ?? t("freeSlot")}</span>
              <strong>{start} – {end}</strong>
            </div>
          );
        })}
      </div>
      <details className={styles.moreSettings}>
        <summary>{t("scheduleDetails")}</summary>
        <SettingsGroup title={t("cycleWeeks")}>
          <SettingRow Icon={Stack} label={t("weekCount")} value={draft.repeat} />
          <div className={styles.expanded}>
            <DemoTabs
              label={t("weekCount")}
              options={[1, 2, 3, 4].map((number) => ({
                id: String(number),
                label: String(number),
              }))}
              value={draft.repeat}
              onChange={(repeat) => update({ repeat })}
            />
          </div>
        </SettingsGroup>
        <SettingsGroup title={t("reminders")}>
          <SettingRow
            Icon={Bell}
            label={t("reminderMode")}
            value={
              draft.reminder === "off"
                ? t("off")
                : t("beforeMinutes", { minutes: draft.reminder })
            }
          />
          <div className={styles.expanded}>
            <div className={styles.chips}>
              {["off", "5", "10", "15", "30", "60"].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === draft.reminder}
                  onClick={() => update({ reminder: value })}
                >
                  {value === "off"
                    ? t("off")
                    : t("minutes", { count: Number(value) })}
                </button>
              ))}
            </div>
            <p className={styles.help}>{t("reminderDemoHint")}</p>
          </div>
        </SettingsGroup>
        <SettingsGroup title={t("tasks")}>
          <SettingRow
            Icon={CheckSquare}
            label={t("autoLink")}
            value={t("autoLinkHint")}
            trailing={
              <button
                type="button"
                className={styles.switch}
                role="switch"
                aria-label={t("autoLink")}
                aria-checked={draft.autoLink}
                onClick={() => update({ autoLink: !draft.autoLink })}
              >
                <span />
              </button>
            }
          />
        </SettingsGroup>
      </details>
    </DemoFrame>
  );
  return render({ preview, editor });
}
