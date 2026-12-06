"use client";

import {
  ArrowCounterClockwise,
  CaretRight,
  Check,
  type Icon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";
import { LessonCard, type LessonData } from "@/components/ui/LessonCard";
import styles from "./features.module.css";

// Keep each demo's draft in one place while the showcase arranges its two views.
export type DemoRenderProps = {
  render: (parts: { editor: ReactNode; preview?: ReactNode }) => ReactNode;
};

// Palette from PlanIt/src/config/themes.js; these demos mirror its settings UI.
export const subjectColors = [
  { id: "blue", color: "#3B82F6" },
  { id: "indigo", color: "#6366F1" },
  { id: "violet", color: "#8B5CF6" },
  { id: "pink", color: "#EC4899" },
  { id: "teal", color: "#14B8A6" },
  { id: "green", color: "#10B981" },
  { id: "orange", color: "#F97316" },
  { id: "red", color: "#EF4444" },
] as const;

export function DemoFrame({
  title,
  children,
  onReset,
  action,
  status,
  statusVisuallyHidden = false,
}: {
  title: string;
  children: ReactNode;
  onReset: () => void;
  action?: ReactNode;
  status?: string;
  statusVisuallyHidden?: boolean;
}) {
  const t = useTranslations("Features.ui");
  const id = useId();
  return (
    <div className={styles.frame} role="group" aria-labelledby={id}>
      <div className={styles.screenHeader}>
        <h4 id={id}>{title}</h4>
        <button
          type="button"
          className={styles.resetButton}
          onClick={onReset}
          aria-label={t("reset")}
          title={t("reset")}
        >
          <ArrowCounterClockwise size={19} aria-hidden="true" />
          <span>{t("resetShort")}</span>
        </button>
      </div>
      <div className={styles.screenBody}>{children}</div>
      <div className={styles.screenFooter}>
        <span
          role="status"
          className={status && !statusVisuallyHidden ? styles.feedback : styles.status}
        >
          {status}
        </span>
        {action}
      </div>
    </div>
  );
}

export function SettingsGroup({
  title,
  children,
  extra,
}: {
  title: string;
  children: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className={styles.settingsGroup}>
      <div className={styles.groupHeading}>
        <h5>{title}</h5>
        {extra}
      </div>
      <div className={styles.groupBody}>{children}</div>
    </div>
  );
}

export function SettingRow({
  label,
  value,
  Icon,
  onClick,
  expanded,
  trailing,
}: {
  label: string;
  value?: string;
  Icon: Icon;
  onClick?: () => void;
  expanded?: boolean;
  trailing?: ReactNode;
}) {
  const contents = (
    <>
      <Icon size={21} aria-hidden="true" />
      <span className={styles.rowCopy}>
        <span>{label}</span>
        {value && <small>{value}</small>}
      </span>
      {trailing}
      {onClick && (
        <CaretRight
          className={expanded ? styles.caretOpen : undefined}
          size={17}
          aria-hidden="true"
        />
      )}
    </>
  );
  return onClick ? (
    <button
      type="button"
      className={styles.settingRow}
      onClick={onClick}
      aria-expanded={expanded}
    >
      {contents}
    </button>
  ) : (
    <div className={styles.settingRow}>{contents}</div>
  );
}

export function DemoTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.tabs} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option.id}
          aria-pressed={value === option.id}
          onClick={() => {
            if (option.id === value) return;
            onChange(option.id);
          }}
          className={value === option.id ? styles.selectedTab : undefined}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Section tabs for a long editor. Every panel stays rendered in the same grid
 * cell, so the frame always has the height of its tallest section: switching
 * never moves the page, and nothing scrolls inside the frame. Inactive panels
 * are invisible and inert.
 */
export function DemoSections<T extends string>({
  label,
  sections,
  value,
  onChange,
}: {
  label: string;
  sections: readonly { id: T; label: string; content: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <>
      <div className={styles.sectionTabs}>
        <DemoTabs
          label={label}
          options={sections.map(({ id, label: optionLabel }) => ({
            id,
            label: optionLabel,
          }))}
          value={value}
          onChange={onChange}
        />
      </div>
      <div className={styles.sectionStack}>
        {sections.map((section) => {
          const active = section.id === value;
          return (
            <div
              key={section.id}
              className={styles.sectionPanel}
              data-active={active}
              inert={!active}
              aria-hidden={!active}
            >
              {section.content}
            </div>
          );
        })}
      </div>
    </>
  );
}

export function ChoiceList({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
          {value === option && <Check size={17} weight="bold" aria-hidden="true" />}
        </button>
      ))}
    </div>
  );
}

export function LessonPreview({ lesson }: { lesson: Partial<LessonData> }) {
  const t = useTranslations("Features.ui");
  return (
    <div className={styles.lessonPreview}>
      <LessonCard
        enable3D
        lesson={{
          id: "feature-preview",
          subjectName: t("math"),
          subjectIndex: 0,
          timeStart: "09:00",
          timeEnd: "10:30",
          displayType: t("lecture"),
          displayRoom: "204",
          teacherName: t("teacherName"),
          ...lesson,
        }}
      />
    </div>
  );
}
