"use client";

import { ArrowsLeftRight, ArrowCounterClockwise, Check } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { motifs, tile } from "@/content/class-patterns.json";
import { fromHex, toHex } from "@/lib/demo-color";
import { ColorSpectrumPicker } from "./ColorSpectrumPicker";
import { DemoTabs } from "./DemoPrimitives";
import styles from "./features.module.css";

type Kind = keyof typeof motifs;
const kinds = Object.keys(motifs) as Kind[];
const centered = { zoom: 100, rotation: 0, x: 0, y: 0 };
function preset(kind: Kind, base: string, end: string, ink: string, zoom: number, rotation: number) {
  return { kind, base: fromHex(base), end: fromHex(end), ink: fromHex(ink), zoom, rotation, x: 0, y: 0 };
}

export const patterns = [
  preset("waves", "#1a1c65", "#006278", "#257d9d", 110, 342),
  preset("petals", "#ffd0de", "#fff2e5", "#ef87ab", 128, 12),
  preset("stars", "#211447", "#434280", "#9663c9", 73, 12),
  preset("arches", "#ffda8a", "#fff6c6", "#ed975e", 119, 0),
  preset("sprigs", "#103d3c", "#195341", "#308572", 98, 335),
  preset("diamonds", "#482051", "#8c1d42", "#bf4566", 128, 0),
];
export type Design = typeof patterns[number];

// An SVG pattern clips to the tile. Include neighbouring strokes that extend
// back into it so scales, steps and honeycombs join up at the edges.
function tilePath(kind: Kind) {
  const d = motifs[kind].d;
  const path = (x: number, y: number) => `M${x} ${y}${d}`;
  const origin = path(0, 0);
  if (kind === "scales") return origin + path(tile, 0) + path(tile, -tile) + path(0, -tile);
  if (kind === "steps" || kind === "honeycomb" || kind === "diamonds") {
    const offsets = [-tile, 0, tile];
    return offsets.flatMap(x => offsets.map(y => path(x, y))).join("");
  }
  return origin;
}
const paths = Object.fromEntries(kinds.map(kind => [kind, tilePath(kind)]));

// PlanIt/src/config/classPatterns.js supplies the same 40-unit tiles for the app.
export function Pattern({ design, sample = false }: { design: Design; sample?: boolean }) {
  const id = useId();
  const { kind, zoom, rotation, x, y } = design;
  const motif = motifs[kind];
  const line = "line" in motif ? motif.line : 0;
  const scale = (sample ? 0.58 : 1) * zoom / 100;
  return (
    <svg aria-hidden="true" width="100%" height="100%" data-pattern={kind} className="pointer-events-none absolute inset-0">
      <defs>
        <linearGradient id={id + "base"} x2="100%" y2="80%">
          <stop stopColor={toHex(design.base)} /><stop offset="1" stopColor={toHex(design.end)} />
        </linearGradient>
        <pattern id={id} width={tile} height={tile} patternUnits="userSpaceOnUse"
          patternTransform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
          <path d={paths[kind]} fill={line ? "none" : toHex(design.ink)} stroke={line ? toHex(design.ink) : "none"}
            strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}base)`} />
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

type Props = { value: Design; onChange: (value: Design) => void };

export function PatternPresets({ value, onChange }: Props) {
  const t = useTranslations("Features.ui.patterns");
  return (
    <div className={styles.patternPresets} role="group" aria-label={t("presets")}>
      {patterns.map(item => (
        <button key={item.kind} type="button" aria-label={t(`presetsByKind.${item.kind}`)}
          aria-pressed={item === value} onClick={() => onChange(item)}>
          <Pattern design={item} sample />
          {item === value && <Check aria-hidden="true" weight="bold" />}
        </button>
      ))}
    </div>
  );
}

const ranges = { zoom: [50, 250, "%"], rotation: [0, 359, "°"], x: [-100, 100, ""], y: [-100, 100, ""] } as const;

export function PatternEditor({ value, onChange }: Props) {
  const t = useTranslations("Features.ui.patterns");
  const [part, setPart] = useState<"shapes" | "colors" | "position">("shapes");
  const [layer, setLayer] = useState<"base" | "end" | "ink">("ink");
  const update = (patch: Partial<Design>) => onChange({ ...value, ...patch });
  return <>
    <DemoTabs label={t("edit")} value={part} onChange={setPart}
      options={(["shapes", "colors", "position"] as const).map(id => ({ id, label: t(id) }))} />
    <div aria-hidden="true" className={styles.patternResult}><Pattern design={value} /></div>
    {part === "shapes" && <>
      <strong className="text-sm" aria-live="polite">{t(`kinds.${value.kind}`)}</strong>
      <div className={styles.motifs} role="group" aria-label={t("shapes")}>
        {kinds.map(kind => (
          <button type="button" key={kind} aria-label={t(`kinds.${kind}`)} title={t(`kinds.${kind}`)}
            aria-pressed={kind === value.kind} onClick={() => update({ kind })}>
            <Pattern design={{ ...value, ...centered, kind }} sample />
            {kind === value.kind && <Check aria-hidden="true" weight="bold" />}
          </button>
        ))}
      </div>
    </>}
    {part === "colors" && <>
      <div role="group" aria-label={t("colors")} className={styles.patternColors}>
        {(["base", "end", "ink"] as const).map(key =>
          <button key={key} type="button" aria-pressed={key === layer} onClick={() => setLayer(key)}>
            <i style={{ background: toHex(value[key]) }} />{t(key)}
          </button>
        )}
        <button type="button" aria-label={t("swap")} title={t("swap")}
          onClick={() => update({ ink: value.base, base: value.ink })}>
          <ArrowsLeftRight size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <ColorSpectrumPicker key={layer} value={value[layer]} label={t(layer)}
        preview={toHex(value[layer])} onChange={color => update({ [layer]: color })} />
    </>}
    {part === "position" && <div className={styles.patternPosition}>
      {(Object.keys(ranges) as (keyof typeof ranges)[]).map(key => {
        const [min, max, suffix] = ranges[key];
        return <label key={key}>
          {t(key)}<span>{value[key]}{suffix}</span>
          <input type="range" min={min} max={max} value={value[key]} aria-label={t(key)} aria-valuetext={value[key] + suffix}
            onChange={event => update({ [key]: event.target.valueAsNumber })} />
        </label>;
      })}
      <button type="button" className={styles.secondaryButton} onClick={() => update(centered)}>
        <ArrowCounterClockwise size={18} aria-hidden="true" />{t("center")}
      </button>
    </div>}
  </>;
}
