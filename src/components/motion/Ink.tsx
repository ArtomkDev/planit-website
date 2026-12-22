import type { CSSProperties, SVGProps } from "react";

type Props = Omit<SVGProps<SVGPathElement>, "d"> & { d: string; at?: number; total?: number };

export const inkAt = (at: number, len?: number) =>
  ({ "--at": `${at}ms`, ...(len && { "--len": `${len}ms` }) } as CSSProperties);

// Draws a path the way a hand would: one stroke after another, longer strokes take longer.
export function Ink({ d, at = 0, total = 500, ...path }: Props) {
  const strokes = d.split(/(?=M)/);
  const weights = strokes.map(stroke => 3 + (stroke.match(/-?[\d.]+/g)?.length ?? 0));
  const step = total / weights.reduce((sum, weight) => sum + weight, 0);
  let start = at;
  return strokes.map((stroke, index) => {
    const len = weights[index] * step;
    const style = inkAt(Math.round(start), Math.round(len));
    start += len;
    return <path key={index} {...path} d={stroke} pathLength={1} className="ink-stroke" style={style} />;
  });
}
