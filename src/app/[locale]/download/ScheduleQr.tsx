"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { previewWeek } from "@/components/ui/preview-week";
import patterns from "./qr-patterns.json";
import styles from "./ScheduleQr.module.css";

// Version 3-Q, all eight masks of https://planitflow.com/download.
// Each lesson has a hand-picked (column, row) at the start of a real vertical run.
const size = patterns[0].rows.length;
// The three finders and the small alignment square need unbroken outlines.
const markers = [[0, 0, 7], [size - 7, 0, 7], [0, size - 7, 7], [20, 20, 5]];
const pitch = 6;
const inset = 0.3;
const dot = pitch - 2 * inset;

function weekFor({ rows, lessons: starts }: typeof patterns[number]) {
  const runs = rows.flatMap((_, x) => {
    const column = rows.map((row, y) => {
      const reserved = markers.some(([left, top, side]) =>
        x >= left && x < left + side && y >= top && y < top + side);
      return reserved ? "." : row[x];
    }).join("");
    return Array.from(column.matchAll(/#+/g), match => ({
      x, y: match.index, length: match[0].length,
    }));
  });

  return previewWeek.map(({ day, lessons }, index) => {
    const column = runs.filter(({ x }) => Math.floor(x * previewWeek.length / size) === index);
    const cards = lessons.map(([start, duration, color], i) => {
      const [left, top] = starts[index][i];
      const target = column.find(({ x, y }) => x === left && y === top);
      if (!target) throw new Error(`Missing QR run for ${day} at ${left},${top}`);
      return { start, duration, color, target };
    });
    const pixels = column.filter(run => !cards.some(card => card.target === run))
      .map(({ x, y, length }) => `M${x * pitch + 3} ${y * pitch + 3}v${(length - 1) * pitch}`).join("");
    return { day, cards, pixels };
  });
}

// Neighbouring masks in this order differ by at least 298 modules, including the wrap.
const cycle = [3, 4, 2, 1, 7, 6, 0, 5];
let lastMask: number | undefined;
function nextMask() {
  // In-app visits share memory. Reloads keep the current history entry, without a new URL or storage key.
  const previous = cycle.indexOf(lastMask ?? window.history.state?.planitQrMask);
  const index = previous < 0 ? Math.floor(Math.random() * cycle.length) : (previous + 1) % cycle.length;
  const mask = cycle[index];
  lastMask = mask;
  try {
    window.history.replaceState({ ...window.history.state, planitQrMask: mask }, "");
  } catch {
    // In a restricted frame the in-memory sequence still works.
  }
  return mask;
}

export function ScheduleQr({ label, weekdays }: { label: string; weekdays: string[] }) {
  const [mask, setMask] = useState<number | null>(null);
  const pattern = patterns[mask ?? cycle[0]];
  const days = useMemo(() => weekFor(pattern), [pattern]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMask(nextMask()));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`taped ${styles.paper}`} data-ink="" data-mask={mask}>
      <svg role="img" aria-label={label} viewBox="-24 -24 222 222" width="222" height="222" fill="currentColor">
        {markers.map(([x, y, side]) => (
          <g key={`${x},${y}`} transform={`translate(${x * pitch} ${y * pitch})`}>
            <g className={styles.eye} style={{ "--delay": x ? "200ms" : "0ms" } as CSSProperties}>
              <rect x="3" y="3" width={(side - 1) * pitch} height={(side - 1) * pitch}
                rx={side === 7 ? 5 : 4} fill="none" stroke="currentColor" strokeWidth={pitch} />
              <rect x="12" y="12" width={(side - 4) * pitch} height={(side - 4) * pitch} rx={side === 7 ? 4.5 : 1.8} />
            </g>
          </g>
        ))}
        <path className={styles.grid} stroke="#dfe1e8" d="M30 0v175M68 0v175M106 0v175M144 0v175" />
        {days.map(({ day, cards, pixels }, index) => (
          <g key={day} style={{ "--delay": `${index * 50}ms` } as CSSProperties}>
            <text className={styles.label} x={11 + index * 38} y="9" textAnchor="middle">{weekdays[index]}</text>
            <path className={styles.pixels} d={pixels} stroke="currentColor" strokeWidth={dot} strokeLinecap="round" />
            {cards.map(({ start, duration, color, target }) => {
              const left = index * 38 - 5;
              const top = start * 32 + 20;
              return (
                <g key={start} className={styles.lesson} style={{
                  "--left": `${left}px`, "--top": `${top}px`, "--height": `${duration * 32 - 4}px`,
                  "--start": `${start * 35}ms`,
                } as CSSProperties}>
                  <rect x={target.x * pitch + inset} y={target.y * pitch + inset} width={dot}
                    height={target.length * pitch - 2 * inset} rx={dot / 2} fill={color} />
                  <path className={styles.lines} d={`M${left + 5} ${top + 7}h19m-19 5h11`} stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
