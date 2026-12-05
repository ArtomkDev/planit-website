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

export function AppearanceDemo({ render }: DemoRenderProps) {
  const t = useTranslations("Features.ui");
  const [draft, setDraft] = useState(initialAppearance);
  const [saved, setSaved] = useState(initialAppearance);
  const [didSave, setDidSave] = useState(false);
  const [section, setSection] = useState<Section>("gradient");
  const [stop, setStop] = useState<Stop>("first");
  const dragging = useRef(false);

  function update(patch: Partial<typeof draft>) {
    setDraft((value) => ({ ...value, ...patch }));
    setDidSave(false);
  }
  const Icon =
    subjectIcons.find((icon) => icon.id === draft.icon)?.Icon ?? Calculator;
  const angle = Math.round(draft.angle);
  const stopColor = draft[stop];

  const preview = (
    <LessonPreview
      lesson={{
        icon: Icon,
        gradientColors:
          draft.mode === "gradient" ? [draft.first, draft.second] : [],
        subjectColor: draft.color,
        gradientAngle: draft.angle + 90,
      }}
    />
  );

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
                {selected && <Check size={18} weight="bold" />}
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
            draft.first === preset.first &&
            draft.second === preset.second;
          return (
            <button
              type="button"
              key={preset.first}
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
              {selected && <Check size={16} weight="bold" />}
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
              update({ angle: snapGradientAngleOnRelease(draft.angle), mode: "gradient" });
            }}
            onChange={(event) => {
              const raw = clampGradientAngle(Number(event.target.value));
              // Keyboard steps stay exact; the magnet only helps a pointer drag.
              update({
                angle: dragging.current ? applySoftCardinalMagnet(raw) : raw,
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
            const selected = stopColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                type="button"
                key={id}
                aria-label={t(`colors.${id}`)}
                aria-pressed={selected}
                style={{ background: color }}
                onClick={() => update({ [stop]: color, mode: "gradient" })}
              >
                {selected && <Check size={14} weight="bold" />}
              </button>
            );
          })}
          <label className={styles.customSwatch} title={t("customColor")}>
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
            <ItemIcon size={24} />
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
        setDidSave(false);
        setSection("gradient");
        setStop("first");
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
