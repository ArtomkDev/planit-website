import type { CSSProperties } from "react";
import Image from "next/image";
import icon from "../../icon.png";
import styles from "./ScheduleQr.module.css";

// https://planitflow.com/download, version 3, level Q. The level leaves room for the icon in the middle.
const rows = [
  "#######..#..##.##.###.#######",
  "#.....#.###....###..#.#.....#",
  "#.###.#.#.#.#..#..#.#.#.###.#",
  "#.###.#..#.#...###.#..#.###.#",
  "#.###.#....#..##...#..#.###.#",
  "#.....#..#..##.#..##..#.....#",
  "#######.#.#.#.#.#.#.#.#######",
  ".........#..###..#...........",
  ".###.##..##..##..##.......##.",
  "#...##.#.#.#.#..#######.##..#",
  "..#.#.####.#.#.##.#...#..#.#.",
  "##..##.#..######....#..###..#",
  "#..####.....#..#.#...#.#..###",
  "###..#.####.##.##..#..##.####",
  "#.##.###.#....#..###.#.###.##",
  "........#..##..##.....#.##..#",
  ".##...#.###....#..#..#.###.##",
  ".#.#...##..#.....#..#..#..#..",
  "#...#.#.#.####....#.#.##..#..",
  "..##....##...#######.##.#####",
  ".###..#...###..####.########.",
  "........###.##..#..##...##.##",
  "#######...#......#.##.#.#.##.",
  "#.....#.#..##..#..#.#...#...#",
  "#.###.#..#.###.#.#..#######.#",
  "#.###.#.#.###.#..#.#....#.##.",
  "#.###.#.#.###...#.#.#..#..#.#",
  "#.....#.##...####.#.#...##.#.",
  "#######.......#...###..#...#.",
];
const size = rows.length;
const ink = "#222238";
const lessonColors = ["#a82652", "#234fb3", "#6a2fa0", "#08715f"];
const eyes = [[0, 0, "#a82652"], [size - 7, 0, "#08715f"], [0, size - 7, "#6a2fa0"]] as const;

const inEye = (x: number, y: number) => (y < 7 && (x < 7 || x >= size - 7)) || (y >= size - 7 && x < 7);
const inIcon = (x: number, y: number) => Math.abs(x - 14) < 4 && Math.abs(y - 14) < 4;

// A long run of modules reads as a class in the week view, a short one stays a square from the hero field.
const runs = rows.flatMap((row, y) => {
  const result: { x: number; y: number; length: number }[] = [];
  for (let x = 0; x < size; x++) {
    if (row[x] !== "#" || inEye(x, y) || inIcon(x, y)) continue;
    const last = result.at(-1);
    if (last && last.x + last.length === x) last.length++;
    else result.push({ x, y, length: 1 });
  }
  return result;
});

// Squares that have not landed yet. They stay outside the quiet zone.
const loose = [[33.9, -2.8, 12], [35.8, -0.8, -18], [38, -3, 30], [34.3, 1.2, 8]];

export function ScheduleQr({ label }: { label: string }) {
  return (
    <div className={styles.code}>
      <svg aria-hidden="true" viewBox="-4 -4 40 37">
        {runs.map(({ x, y, length }, index) => (
          <rect key={`${x},${y}`} x={x + 0.04} y={y + 0.04} width={length - 0.08} height={0.92} rx={length > 2 ? 0.34 : 0.1}
            fill={length > 2 ? lessonColors[(x * 3 + y) % lessonColors.length] : ink}
            style={{
              "--x": `${14 + (index * 7) % 12 - x * 0.3}px`,
              "--y": `${(index * 11) % 17 - 8}px`,
              "--turn": `${(index * 47) % 180 - 90}deg`,
              animationDelay: `${420 + y * 18 + (index * 13) % 60}ms`,
            } as CSSProperties} />
        ))}
        {eyes.map(([x, y, color]) => (
          <g key={`${x},${y}`} transform={`translate(${x} ${y})`}>
            <rect x=".5" y=".5" width="6" height="6" rx="1.5" fill="none" stroke={ink} />
            <rect x="2" y="2" width="3" height="3" rx=".7" fill={color} />
          </g>
        ))}
        {loose.map(([x, y, turn]) => (
          <rect key={y} x={x} y={y} width=".92" height=".92" rx=".1" fill="var(--brand)" transform={`rotate(${turn} ${x} ${y})`} />
        ))}
      </svg>
      <Image src={icon} unoptimized alt={label} width={42} height={42} className={styles.icon} />
      <i aria-hidden="true" className={styles.scanner} />
    </div>
  );
}
