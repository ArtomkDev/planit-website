"use client";

import { Bell, Check, CheckSquare, Stack } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  DemoFrame,
  DemoSections,
  DemoTabs,
  SettingRow,
  SettingsGroup,
} from "./DemoPrimitives";
import styles from "./features.module.css";

const initialSettings = {
  start: "09:00",
  duration: "90",
  pause: "10",
  repeat: "2",
  reminder: "30",
  autoLink: true,
};

export type FirstSlot = { start: string; end: string };

function formatTime(value: number) {
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

function getTiming(settings: typeof initialSettings) {
  const [hours, minutes] = settings.start.split(":").map(Number);
  const start = hours * 60 + minutes;
  const duration = Number(settings.duration);
  const pause = Number(settings.pause);
  const invalidDuration =
    !settings.duration ||
    !settings.pause ||
    !Number.isInteger(duration) ||
    !Number.isInteger(pause) ||
    duration < 5 ||
    duration > 240 ||
    pause < 0 ||
    pause > 120;
  const valid =
    !invalidDuration &&
    Boolean(settings.start) &&
    start + duration * 3 + pause * 2 <= 1439;
  return { start, duration, pause, invalidDuration, valid };
}

export function ScheduleSettingsDemo({ onFirstSlotChange }: {
  onFirstSlotChange?: (slot: FirstSlot | null) => void;
} = {}) {
  const t = useTranslations("Features.ui");
  const [draft, setDraft] = useState(initialSettings);
  const [saved, setSaved] = useState(initialSettings);
  const [status, setStatus] = useState<"saved" | "resetDone" | null>(null);
  // One section at a time keeps the frame short without a scroll area inside it.
  const [section, setSection] = useState<"time" | "weeks" | "reminders">("time");
  const { start, duration, pause, invalidDuration, valid } = getTiming(draft);
  const didSave = status === "saved";

  function updateDraft(next: typeof draft, restoreDefault = false) {
    setDraft(next);
    setStatus(null);
    if (restoreDefault && next !== draft) {
      onFirstSlotChange?.(null);
      return;
    }
    if (next.start === draft.start && next.duration === draft.duration && next.pause === draft.pause) return;

    const nextTiming = getTiming(next);
    if (nextTiming.valid && (!valid || nextTiming.start !== start || nextTiming.duration !== duration)) {
      onFirstSlotChange?.({
        start: formatTime(nextTiming.start),
        end: formatTime(nextTiming.start + nextTiming.duration),
      });
    }
  }

  function update(patch: Partial<typeof draft>) {
    updateDraft({ ...draft, ...patch });
  }

  return (
    <DemoFrame
      title={t("scheduleSettings")}
      onReset={() => {
        setDraft(initialSettings);
        setSaved(initialSettings);
        setStatus("resetDone");
        setSection("time");
        onFirstSlotChange?.(null);
      }}
      status={status ? t(status) : undefined}
      statusVisuallyHidden={didSave}
      action={
        <>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => updateDraft(saved, saved === initialSettings)}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={!valid}
            onClick={() => {
              setSaved(draft);
              setStatus("saved");
            }}
          >
            {didSave && <Check size={18} aria-hidden="true" />}
            {t(didSave ? "saved" : "save")}
          </button>
        </>
      }
    >
      <DemoSections
        label={t("sectionsLabel")}
        value={section}
        onChange={setSection}
        sections={[
          {
            id: "time",
            label: t("time"),
            content: (
              <>
                <SettingsGroup title={t("timing")}>
                  <label className={styles.field}>
                    {t("dayStart")}
                    <input
                      type="time"
                      className={styles.input}
                      value={draft.start}
                      onChange={(event) => update({ start: event.target.value })}
                    />
                  </label>
                  <label className={styles.field}>
                    {t("allDurations")}
                    <input
                      type="number"
                      min={5}
                      max={240}
                      className={styles.input}
                      value={draft.duration}
                      onChange={(event) => update({ duration: event.target.value })}
                    />
                  </label>
                  <label className={styles.field}>
                    {t("allBreaks")}
                    <input
                      type="number"
                      min={0}
                      max={120}
                      className={styles.input}
                      value={draft.pause}
                      onChange={(event) => update({ pause: event.target.value })}
                    />
                  </label>
                </SettingsGroup>
                <p className={styles.help}>{t("timingHint")}</p>
                <SettingsGroup title={t("lessonTimes")}>
                  {valid ? (
                    <div className={styles.slotGrid}>
                      {[0, 1, 2].map((index) => {
                        const lessonStart = start + index * (duration + pause);
                        return (
                          <div key={index}>
                            <span>{t("lessonNumber", { number: index + 1 })}</span>
                            <strong>
                              {formatTime(lessonStart)}–{formatTime(lessonStart + duration)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p role="alert" className={`${styles.error} ${styles.expanded}`}>
                      {t(invalidDuration ? "invalidDuration" : "invalidTiming")}
                    </p>
                  )}
                </SettingsGroup>
              </>
            ),
          },
          {
            id: "weeks",
            label: t("weeks"),
            content: (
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
            ),
          },
          {
            id: "reminders",
            label: t("reminders"),
            content: (
              <>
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
              </>
            ),
          },
        ]}
      />
      {!valid && section !== "time" && (
        <p role="alert" className={styles.error}>
          {t("fixTimeTab")}
        </p>
      )}
    </DemoFrame>
  );
}
