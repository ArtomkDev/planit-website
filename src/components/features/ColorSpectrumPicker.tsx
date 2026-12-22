"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { fromHex, gradientAngle, toHex, type Hsv } from "@/lib/demo-color";
import styles from "./ColorSpectrumPicker.module.css";

function channelKey(event: KeyboardEvent<HTMLInputElement>, value: number, max: number) {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const step = event.shiftKey ? 10 : 1;
  const movement: Record<string, number> = {
    ArrowLeft: -step, ArrowRight: step, ArrowDown: -step, ArrowUp: step,
    PageUp: 10, PageDown: -10, Home: -value, End: max - value,
  };
  if (!Object.hasOwn(movement, event.key)) return;
  event.preventDefault();
  return Math.min(max, Math.max(0, value + movement[event.key]));
}

export function ColorSpectrumPicker({ value, label, preview, onChange }: {
  value: Hsv;
  preview: string;
  label: string;
  onChange: (value: Hsv) => void;
}) {
  const t = useTranslations("Features.ui");
  const [typed, setTyped] = useState<string | null>(null);
  const hex = toHex(value);
  const saturation = Math.round(value.s * 100);
  const brightness = Math.round(value.v * 100);
  const hue = Math.round(value.h);
  const pure = toHex({ ...value, s: 1, v: 1 });

  function adjust(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const clamp = (ratio: number) => Math.min(1, Math.max(0, ratio));
    onChange({
      ...value,
      s: clamp((event.clientX - box.left) / box.width),
      v: 1 - clamp((event.clientY - box.top) / box.height),
    });
  }

  return (
    <div className={styles.picker} role="group" aria-label={label}>
      <div className={styles.values}>
        <span>{t("spectrum")}</span>
        <span>{saturation}% · {brightness}%</span>
      </div>
      <div className={styles.plane} data-spectrum="" style={{ backgroundColor: pure }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          adjust(event);
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) adjust(event);
        }}>
        {(["s", "v"] as const).map(channel => (
          <input key={channel} type="range" min="0" max="100" value={channel === "s" ? saturation : brightness}
            aria-label={label + " · " + t(channel === "s" ? "saturation" : "brightness")}
            aria-orientation={channel === "s" ? "horizontal" : "vertical"}
            aria-valuetext={(channel === "s" ? saturation : brightness) + "%"}
            onChange={event => onChange({ ...value, [channel]: event.target.valueAsNumber / 100 })}
            onKeyDown={event => {
              const axis = event.key === "ArrowLeft" || event.key === "ArrowRight" ? "s"
                : event.key === "ArrowUp" || event.key === "ArrowDown" ? "v" : channel;
              const next = channelKey(event, axis === "s" ? saturation : brightness, 100);
              if (next !== undefined) onChange({ ...value, [axis]: next / 100 });
            }} />
        ))}
        <span aria-hidden="true" className={styles.thumb}
          style={{ left: value.s * 100 + "%", top: (1 - value.v) * 100 + "%", background: hex }} />
      </div>
      <div className={styles.values}><span>{t("hue")}</span><span>{hue}°</span></div>
      <label className={styles.track}>
        <span className={styles.rainbow} />
        <span className={styles.thumb} style={{ left: value.h / 3.6 + "%", background: pure }} />
        <input type="range" min="0" max="360" value={hue} aria-label={label + " · " + t("hue")}
          aria-valuetext={hue + "°"} onChange={event => onChange({ ...value, h: event.target.valueAsNumber })}
          onKeyDown={event => {
            const next = channelKey(event, hue, 360);
            if (next !== undefined) onChange({ ...value, h: next });
          }} />
      </label>
      <label className={styles.hex}>
        <span aria-hidden="true" style={{ background: preview }} />{t("hex")}
        <input type="text" aria-label={label + " · " + t("hex")} maxLength={7} autoComplete="off" spellCheck={false}
          value={typed ?? hex.toUpperCase()} onFocus={event => event.target.select()}
          onChange={event => {
            const next = event.target.value.toUpperCase();
            setTyped(next);
            if (/^#?[0-9A-F]{6}$/.test(next)) onChange(fromHex("#" + next.replace("#", ""), value.h));
          }}
          onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
          onBlur={() => setTyped(null)} />
      </label>
    </div>
  );
}

export function AngleControl({ value, onChange }: {value: number; onChange: (angle: number) => void}) {
  const t = useTranslations("Features.ui");
  const drag = useRef<number | null>(null);
  return (
    <div className={styles.angle}>
      <div className={styles.values}><span>{t("angle")}</span><span>{value}°</span></div>
      <label className={styles.track}>
        <span className={styles.line} style={{ backgroundSize: value / 3.59 + "% 100%" }} />
        <span className={styles.thumb} style={{ left: value / 3.59 + "%" }} />
        <input type="range" min="0" max="359" value={value} aria-label={t("angle")} aria-valuetext={value + "°"}
          onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = value;
          }}
          onChange={event => {
            const raw = event.target.valueAsNumber;
            if (drag.current === null) return onChange(raw);
            drag.current = raw;
            onChange(gradientAngle(raw, false));
          }}
          onLostPointerCapture={() => {
            if (drag.current !== null) onChange(gradientAngle(drag.current, true));
            drag.current = null;
          }} />
      </label>
      <div aria-hidden="true" className={styles.ticks}>
        {[0, 90, 180, 270, 359].map(mark => <span key={mark}>{mark}°</span>)}
      </div>
    </div>
  );
}
