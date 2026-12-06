"use client";

import {
  Atom,
  BookOpen,
  Calculator,
  Check,
  CodeBlock,
  Flask,
  Palette,
  Plus,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { type CSSProperties, useRef, useState } from "react";
import {
  CARDINAL_GRADIENT_ANGLES,
  GRADIENT_ANGLE_MAX,
  applySoftCardinalMagnet,
  clampGradientAngle,
  snapGradientAngleOnRelease,
} from "@/lib/gradient-angles";
import {
  DemoFrame,
  DemoSections,
  type DemoRenderProps,
  LessonPreview,
  SettingsGroup,
  subjectColors,
} from "./DemoPrimitives";
import styles from "./features.module.css";

const subjectIcons = [
  { id: "calculator", Icon: Calculator },
  { id: "code", Icon: CodeBlock },
  { id: "flask", Icon: Flask },
  { id: "atom", Icon: Atom },
  { id: "book", Icon: BookOpen },
  { id: "palette", Icon: Palette },
] as const;

// The first preset is the app's default gradient (createDefaultGradient).
// Angles use PlanIt's convention: 0° runs left to right.
const gradientPresets = [
  { first: "#4800bd", second: "#11d3a9", angle: 125 },
  { first: "#ff512f", second: "#dd2476", angle: 45 },
  { first: "#1e3a8a", second: "#0ea5e9", angle: 135 },
  { first: "#c2410c", second: "#f59e0b", angle: 45 },
] as const;

type Stop = "first" | "second";
type Section = "color" | "gradient" | "icon";

const initialAppearance = {
  mode: "gradient" as "color" | "gradient",
  color: "#3B82F6",
  first: gradientPresets[0].first as string,
  second: gradientPresets[0].second as string,
  angle: gradientPresets[0].angle as number,
  icon: "calculator",
};

const toCss = (angle: number) => `linear-gradient(${angle + 90}deg, var(--a), var(--b))`;

function lessonStyle(appearance: typeof initialAppearance) {
  return {
    icon: subjectIcons.find((icon) => icon.id === appearance.icon)?.Icon ?? Calculator,
    gradientColors: appearance.mode === "gradient" ? [appearance.first, appearance.second] : [],
    subjectColor: appearance.color,
    gradientAngle: appearance.angle + 90,
  };
}

export type AppearanceStyle = ReturnType<typeof lessonStyle>;

export function AppearanceDemo({ render, onStyleChange }: DemoRenderProps & {
  onStyleChange?: (style: AppearanceStyle | null) => void;
}) {
  const t = useTranslations("Features.ui");
  const [draft, setDraft] = useState(initialAppearance);
  const [saved, setSaved] = useState(initialAppearance);
  const [status, setStatus] = useState<"saved" | "resetDone" | null>(null);
  const [section, setSection] = useState<Section>("gradient");
  const [stop, setStop] = useState<Stop>("first");
  const dragging = useRef(false);

  function update(patch: Partial<typeof draft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    setStatus(null);
    onStyleChange?.(lessonStyle(next));
  }
  const angle = Math.round(draft.angle);
  const stopColor = draft[stop];
  const normalizedStopColor = stopColor.toLowerCase();
  const customColor = !subjectColors.some(
    ({ color }) => color.toLowerCase() === normalizedStopColor,
  );
  const didSave = status === "saved";

  const preview = <LessonPreview lesson={lessonStyle(draft)} />;

  const colorSection = (
    <SettingsGroup title={t("color")}>
      <div className={styles.colorGrid} role="group" aria-label={t("color")}>
        {subjectColors.map(({ id, color }) => {
          const selected = draft.mode === "color" && draft.color === color;
          return (
            <button
              type="button"
              key={id}
              className={styles.colorTile}
              aria-pressed={selected}
              onClick={() => update({ color, mode: "color" })}
            >
              <span className={styles.swatch} style={{ background: color }}>
                {selected && <Check size={18} weight="bold" aria-hidden="true" />}
              </span>
              {t(`colors.${id}`)}
            </button>
          );
        })}
      </div>
    </SettingsGroup>
  );

  const gradientSection = (
    <SettingsGroup title={t("gradient")}>
      <div className={styles.presetRow} role="group" aria-label={t("gradients")}>
        {gradientPresets.map((preset, index) => {
          const selected =
            draft.mode === "gradient" &&
            draft.first.toLowerCase() === preset.first.toLowerCase() &&
            draft.second.toLowerCase() === preset.second.toLowerCase() &&
            angle === preset.angle;
          return (
            <button
              type="button"
              key={`${preset.first}-${preset.second}-${index}`}
              aria-label={t("gradientNumber", { number: index + 1 })}
              aria-pressed={selected}
              className={styles.presetTile}
              style={
                {
                  "--a": preset.first,
                  "--b": preset.second,
                  backgroundImage: toCss(preset.angle),
                } as CSSProperties
              }
              onClick={() =>
                update({
                  mode: "gradient",
                  first: preset.first,
                  second: preset.second,
                  angle: preset.angle,
                })
              }
            >
              {selected && <Check size={16} weight="bold" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className={styles.angleField}>
        <div className={styles.angleHeader}>
          <label htmlFor="appearance-angle">{t("angle")}</label>
          <output htmlFor="appearance-angle">{angle}°</output>
        </div>
        <div className={styles.angleSlider}>
          <input
            id="appearance-angle"
            type="range"
            min={0}
            max={GRADIENT_ANGLE_MAX}
            step={1}
            value={draft.angle}
            style={{ "--p": draft.angle / GRADIENT_ANGLE_MAX } as CSSProperties}
            onPointerDown={() => {
              dragging.current = true;
            }}
            onPointerUp={() => {
              dragging.current = false;
              const snappedAngle = snapGradientAngleOnRelease(draft.angle);
              if (snappedAngle !== draft.angle) {
                update({ angle: snappedAngle, mode: "gradient" });
              }
            }}
            onPointerCancel={() => {
              dragging.current = false;
            }}
            onBlur={() => {
              dragging.current = false;
            }}
            onChange={(event) => {
              const raw = clampGradientAngle(Number(event.target.value));
              // Keyboard steps stay exact; the magnet only helps a pointer drag.
              update({
                angle: dragging.current ? Math.round(applySoftCardinalMagnet(raw)) : raw,
                mode: "gradient",
              });
            }}
          />
          <span className={styles.angleTicks} aria-hidden="true">
            {CARDINAL_GRADIENT_ANGLES.map((value) => (
              <span key={value} style={{ left: `${(value / GRADIENT_ANGLE_MAX) * 100}%` }}>
                {value}°
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className={styles.stopPicker}>
        <div className={styles.stopTabs} role="group" aria-label={t("gradientSettings")}>
          {(["first", "second"] as const).map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={stop === id}
              onClick={() => setStop(id)}
            >
              <span className={styles.stopDot} style={{ background: draft[id] }} />
              {t(id === "first" ? "firstColor" : "secondColor")}
            </button>
          ))}
        </div>
        <div className={styles.stopSwatches} role="group" aria-label={t(stop === "first" ? "firstColor" : "secondColor")}>
          {subjectColors.map(({ id, color }) => {
            const selected = normalizedStopColor === color.toLowerCase();
            return (
              <button
                type="button"
                key={id}
                aria-label={t(`colors.${id}`)}
                aria-pressed={selected}
                style={{ background: color }}
                onClick={() => update({ [stop]: color, mode: "gradient" })}
              >
                {selected && <Check size={14} weight="bold" aria-hidden="true" />}
              </button>
            );
          })}
          <label className={styles.customSwatch} data-active={customColor} title={t("customColor")}>
            <Plus size={14} weight="bold" aria-hidden="true" />
            <input
              type="color"
              aria-label={t("customColor")}
              value={stopColor}
              onChange={(event) => update({ [stop]: event.target.value, mode: "gradient" })}
            />
          </label>
        </div>
      </div>
    </SettingsGroup>
  );

  const iconSection = (
    <SettingsGroup title={t("subjectIcon")}>
      <div className={styles.iconGrid} role="group" aria-label={t("chooseIcon")}>
        {subjectIcons.map(({ id, Icon: ItemIcon }) => (
          <button
            type="button"
            key={id}
            aria-label={t(`icons.${id}`)}
            aria-pressed={draft.icon === id}
            onClick={() => update({ icon: id })}
          >
            <ItemIcon size={24} aria-hidden="true" />
          </button>
        ))}
      </div>
    </SettingsGroup>
  );

  const editor = (
    <DemoFrame
      title={t("cardColor")}
      onReset={() => {
        setDraft(initialAppearance);
        setSaved(initialAppearance);
        setStatus("resetDone");
        setSection("gradient");
        setStop("first");
        dragging.current = false;
        onStyleChange?.(null);
      }}
      status={status ? t(status) : undefined}
      statusVisuallyHidden={didSave}
      action={
        <>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setDraft(saved);
              setStatus(null);
              if (draft !== saved) {
                onStyleChange?.(saved === initialAppearance ? null : lessonStyle(saved));
              }
            }}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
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
          { id: "color", label: t("color"), content: colorSection },
          { id: "gradient", label: t("gradient"), content: gradientSection },
          { id: "icon", label: t("icon"), content: iconSection },
        ]}
      />
    </DemoFrame>
  );
  return render({ editor, preview });
}
