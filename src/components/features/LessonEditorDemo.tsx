"use client";

import {
  Bell,
  BookOpen,
  CalendarDots,
  CaretDown,
  Check,
  Clock,
  MapPin,
  Tag,
  User,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { AppearanceStyle } from "./AppearanceDemo";
import type { FirstSlot } from "./ScheduleSettingsDemo";
import {
  ChoiceList,
  DemoFrame,
  DemoSections,
  DemoTabs,
  type DemoRenderProps,
  LessonPreview,
  SettingRow,
  SettingsGroup,
} from "./DemoPrimitives";
import styles from "./features.module.css";

type ExpandedField =
  | "subject"
  | "type"
  | "teacher"
  | "room"
  | "repeat"
  | "reminder"
  | null;
type LessonDraft = {
  subject: string;
  type: string;
  localType?: string;
  teacher: string;
  room: string;
  start: string;
  end: string;
  manualTime: boolean;
  timeMode: "slot" | "custom";
  weeks: number[];
  reminder: string;
  scope: "global" | "local";
};

export function LessonEditorDemo({ render, appearanceStyle, firstSlot, onResetSync }: DemoRenderProps & {
  appearanceStyle?: AppearanceStyle | null;
  firstSlot?: FirstSlot | null;
  onResetSync?: () => void;
}) {
  const t = useTranslations("Features.ui");
  const [initial] = useState<LessonDraft>(() => ({
    subject: t("chemistry"),
    type: t("lecture"),
    teacher: t("teacherName"),
    room: "204",
    start: "09:00",
    end: "10:30",
    manualTime: false,
    timeMode: "slot",
    weeks: [1, 2],
    reminder: "default",
    scope: "global",
  }));
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [expanded, setExpanded] = useState<ExpandedField>(null);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [status, setStatus] = useState<"saved" | "resetDone" | null>(null);
  // One section at a time keeps the frame short without a scroll area inside it.
  const [section, setSection] = useState<"basics" | "details">("basics");

  function update(patch: Partial<LessonDraft>) {
    setDraft((value) => ({ ...value, ...patch }));
    setStatus(null);
  }
  function toggle(field: ExpandedField) {
    setExpanded((value) => (value === field ? null : field));
  }
  function updateTime(patch: Partial<FirstSlot>) {
    update({ start, end, ...patch, manualTime: true });
  }
  function reset() {
    setDraft(initial);
    setSaved(initial);
    setExpanded(null);
    setScopeOpen(false);
    setStatus("resetDone");
    setSection("basics");
    onResetSync?.();
  }
  const syncedSlot = draft.manualTime ? null : firstSlot;
  const start = syncedSlot?.start ?? draft.start;
  const end = syncedSlot?.end ?? draft.end;
  const validTime = Boolean(start && end && end > start);
  const didSave = status === "saved";
  const currentType =
    draft.scope === "local" ? (draft.localType ?? draft.type) : draft.type;
  const repeatValue =
    draft.weeks.length === 2
      ? t("everyWeek")
      : t("selectedWeeks", { weeks: draft.weeks.join(", ") });
  const reminderValue =
    draft.reminder === "default"
      ? t("defaultReminder")
      : draft.reminder === "off"
        ? t("off")
        : t("beforeMinutes", { minutes: draft.reminder });

  const preview = (
    <>
      <LessonPreview
        lesson={{
          subjectName: draft.subject,
          subjectIndex:
            draft.subject === t("informatics")
              ? 1
              : draft.subject === t("chemistry")
                ? 2
                : 0,
          displayType: currentType,
          displayRoom: draft.room.trim(),
          teacherName: draft.teacher,
          timeStart: start || "—",
          timeEnd: end || "—",
          ...appearanceStyle,
        }}
      />
      <div role="status" className={styles.previewSync}>
        {appearanceStyle && <span>{t("syncedFromAppearance")}</span>}
        {syncedSlot && <span>{t("syncedFromSchedule")}</span>}
      </div>
    </>
  );
  const editor = (
    <DemoFrame
      title={t("editLesson")}
      onReset={reset}
      status={status ? t(status) : undefined}
      statusVisuallyHidden={didSave}
      action={
        <>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setDraft(saved);
              setExpanded(null);
              setScopeOpen(false);
              setStatus(null);
            }}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={!validTime}
            onClick={() => {
              setSaved(draft);
              setExpanded(null);
              setScopeOpen(false);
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
        onChange={(value) => {
          setSection(value);
          setExpanded(null);
          setScopeOpen(false);
        }}
        sections={[
          {
            id: "basics",
            label: t("basics"),
            content: (
              <>
                <SettingsGroup title={t("subject")}>
                  <SettingRow
                    Icon={BookOpen}
                    label={t("subjectName")}
                    value={draft.subject}
                    expanded={expanded === "subject"}
                    onClick={() => toggle("subject")}
                  />
                  {expanded === "subject" && (
                    <ChoiceList
                      label={t("subject")}
                      options={[t("math"), t("informatics"), t("chemistry")]}
                      value={draft.subject}
                      onChange={(subject) => {
                        update({ subject });
                        setExpanded(null);
                      }}
                    />
                  )}
                </SettingsGroup>
                <SettingsGroup title={t("time")}>
                  <div className={styles.expanded}>
                    <DemoTabs
                      label={t("time")}
                      options={[
                        { id: "slot", label: t("slotTime") },
                        { id: "custom", label: t("customTime") },
                      ]}
                      value={draft.timeMode}
                      onChange={(timeMode) =>
                        update({
                          timeMode,
                          ...(timeMode === "slot"
                            ? { start: initial.start, end: initial.end }
                            : {}),
                        })
                      }
                    />
                  </div>
                  {draft.timeMode === "slot" ? (
                    <SettingRow
                      Icon={Clock}
                      label={t("lessonNumber", { number: 1 })}
                      value={`${start} – ${end}`}
                    />
                  ) : (
                    <>
                      <label className={styles.field}>
                        {t("start")}
                        <input
                          className={styles.input}
                          type="time"
                          value={start}
                          onChange={(event) => updateTime({ start: event.target.value })}
                        />
                      </label>
                      <label className={styles.field}>
                        {t("end")}
                        <input
                          className={styles.input}
                          type="time"
                          value={end}
                          onChange={(event) => updateTime({ end: event.target.value })}
                        />
                      </label>
                      {!validTime && (
                        <p role="alert" className={styles.error}>
                          {t("invalidTime")}
                        </p>
                      )}
                    </>
                  )}
                </SettingsGroup>
                <SettingsGroup
                  title={t("classType")}
                  extra={
                    <button
                      type="button"
                      className={styles.scopeButton}
                      aria-expanded={scopeOpen}
                      onClick={() => setScopeOpen(!scopeOpen)}
                    >
                      {t(draft.scope === "global" ? "allLessons" : "thisLesson")}
                      <CaretDown size={12} aria-hidden="true" />
                    </button>
                  }
                >
                  {scopeOpen && (
                    <div className={styles.expanded}>
                      <DemoTabs
                        label={t("scope")}
                        options={[
                          { id: "global", label: t("allLessons") },
                          { id: "local", label: t("thisLesson") },
                        ]}
                        value={draft.scope}
                        onChange={(scope) => update({ scope })}
                      />
                      <p className={styles.help}>
                        {t(
                          draft.scope === "global" ? "globalScopeHint" : "localScopeHint",
                        )}
                      </p>
                    </div>
                  )}
                  <SettingRow
                    Icon={Tag}
                    label={t("classType")}
                    value={currentType}
                    expanded={expanded === "type"}
                    onClick={() => toggle("type")}
                  />
                  {expanded === "type" && (
                    <ChoiceList
                      label={t("classType")}
                      options={[t("lecture"), t("practice"), t("lab"), t("seminar")]}
                      value={currentType}
                      onChange={(type) => {
                        update(draft.scope === "global" ? { type } : { localType: type });
                        setExpanded(null);
                      }}
                    />
                  )}
                </SettingsGroup>
              </>
            ),
          },
          {
            id: "details",
            label: t("details"),
            content: (
              <SettingsGroup title={t("details")}>
                <SettingRow
                  Icon={MapPin}
                  label={t("room")}
                  value={draft.room}
                  expanded={expanded === "room"}
                  onClick={() => toggle("room")}
                />
                {expanded === "room" && (
                  <div className={styles.expanded}>
                    <label className={styles.help}>
                      {t("room")}
                      <input
                        className={styles.input}
                        value={draft.room}
                        maxLength={40}
                        onChange={(event) => update({ room: event.target.value })}
                      />
                    </label>
                  </div>
                )}
                <SettingRow
                  Icon={User}
                  label={t("teacher")}
                  value={draft.teacher}
                  expanded={expanded === "teacher"}
                  onClick={() => toggle("teacher")}
                />
                {expanded === "teacher" && (
                  <ChoiceList
                    label={t("teacher")}
                    options={[t("teacherName"), t("secondTeacher"), t("thirdTeacher")]}
                    value={draft.teacher}
                    onChange={(teacher) => {
                      update({ teacher });
                      setExpanded(null);
                    }}
                  />
                )}
                <SettingRow
                  Icon={CalendarDots}
                  label={t("when")}
                  value={repeatValue}
                  expanded={expanded === "repeat"}
                  onClick={() => toggle("repeat")}
                />
                {expanded === "repeat" && (
                  <div className={styles.expanded}>
                    <DemoTabs
                      label={t("repeat")}
                      options={[
                        { id: "all", label: t("everyWeek") },
                        { id: "selected", label: t("chooseWeeks") },
                      ]}
                      value={draft.weeks.length === 2 ? "all" : "selected"}
                      onChange={(mode) =>
                        update({ weeks: mode === "all" ? [1, 2] : [1] })
                      }
                    />
                    <p className={styles.help}>{t("cycleWeeks")}</p>
                    <div className={styles.chips}>
                      {[1, 2].map((week) => (
                        <button
                          key={week}
                          type="button"
                          aria-label={t("week", { number: week })}
                          aria-pressed={draft.weeks.includes(week)}
                          aria-disabled={
                            draft.weeks.includes(week) && draft.weeks.length === 1
                              ? "true"
                              : undefined
                          }
                          onClick={() => {
                            if (draft.weeks.includes(week) && draft.weeks.length === 1)
                              return;
                            update({
                              weeks: draft.weeks.includes(week)
                                ? draft.weeks.filter((value) => value !== week)
                                : [...draft.weeks, week].sort((a, b) => a - b),
                            });
                          }}
                        >
                          {week}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <SettingRow
                  Icon={Bell}
                  label={t("reminderMode")}
                  value={reminderValue}
                  expanded={expanded === "reminder"}
                  onClick={() => toggle("reminder")}
                />
                {expanded === "reminder" && (
                  <div className={styles.expanded}>
                    <div className={styles.chips}>
                      {["default", "off", "5", "10", "15", "30", "60"].map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={draft.reminder === value}
                          onClick={() => update({ reminder: value })}
                        >
                          {value === "default"
                            ? t("default")
                            : value === "off"
                              ? t("off")
                              : t("minutes", { count: Number(value) })}
                        </button>
                      ))}
                    </div>
                    <p className={styles.help}>{t("reminderDemoHint")}</p>
                  </div>
                )}
              </SettingsGroup>
            ),
          },
        ]}
      />
      {!validTime && section === "details" && (
        <p role="alert" className={styles.error}>
          {t("fixTimeTab")}
        </p>
      )}
    </DemoFrame>
  );
  return render({ editor, preview });
}
