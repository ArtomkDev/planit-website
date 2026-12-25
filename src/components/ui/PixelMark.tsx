import type { CSSProperties } from "react";

type Cell = readonly [x: number, y: number];
type Square = { cells: readonly Cell[]; turn: number; opacity?: number; children?: Square[] };
type Mark = { step: number; size: number; width: number; height: number; squares: Square[] };

// Squares slide out of one another, starting from the middle at [1, 1]. "turn" is a square's place in the queue.
// Each square has one cell per shape. The mark takes the next shape while everything is hidden behind the middle.
// The number of shapes matches the pixel-slide keyframes.
const middle: Cell = [1, 1];
const marks: Record<"trail" | "plus", Mark> = {
  // .#.#.   ##..#   #.#..   .##..
  // ###.#   .###.   ###.#   ###.#
  // .##..   .##..   .#.#.   #..#.
  trail: {
    step: 7, size: 6, width: 34, height: 20,
    squares: [
      { turn: 1, cells: [[1, 0], [1, 0], [0, 0], [1, 0]] },
      { turn: 2, cells: [[0, 1], [0, 0], [0, 1], [0, 1]] },
      { turn: 3, cells: [[1, 2], [1, 2], [1, 2], [0, 2]] },
      { turn: 4, cells: [[2, 1], [2, 1], [2, 1], [2, 1]], children: [
        { turn: 5, opacity: 0.95, cells: [[2, 2], [2, 2], [2, 0], [2, 0]] },
        { turn: 6.5, opacity: 0.75, cells: [[3, 0], [3, 1], [3, 2], [3, 2]], children: [
          { turn: 8, opacity: 0.5, cells: [[4, 1], [4, 0], [4, 1], [4, 1]] },
        ] },
      ] },
    ],
  },
  // .#.   ##.   #.#   .##
  // ###   .#.   .#.   .#.
  // .#.   .##   #.#   ##.
  plus: {
    step: 9, size: 7, width: 25, height: 25,
    squares: [
      { turn: 1, cells: [[1, 0], [1, 0], [2, 0], [1, 0]] },
      { turn: 2, cells: [[0, 1], [0, 0], [0, 0], [2, 0]] },
      { turn: 3, cells: [[1, 2], [1, 2], [0, 2], [1, 2]] },
      { turn: 4, cells: [[2, 1], [2, 2], [2, 2], [0, 2]] },
    ],
  },
};

function Branch({ square, parent, step, size }: { square: Square; parent?: Square; step: number; size: number }) {
  const { cells, turn, opacity, children } = square;
  const style: Record<string, string> = { "--at": `${300 + turn * 95}ms` };
  cells.forEach(([x, y], shape) => {
    const [fromX, fromY] = parent?.cells[shape] ?? middle;
    style[`--shape-${shape + 1}`] = `${(x - fromX) * step}px ${(y - fromY) * step}px`;
  });
  return (
    <g style={style as CSSProperties}>
      {/* A square is drawn over its children, so they stay hidden behind it until they slide out. */}
      {children?.map(child => <Branch key={child.turn} square={child} parent={square} step={step} size={size} />)}
      <rect x={middle[0] * step} y={middle[1] * step} width={size} height={size} opacity={opacity} />
    </g>
  );
}

/** Squares from the hero pixel field. "trail" opens a section label, "plus" marks a point on a line. */
export function PixelMark({ shape = "trail" }: { shape?: keyof typeof marks }) {
  const { step, size, width, height, squares } = marks[shape];
  return (
    <svg aria-hidden="true" data-ink="" data-loop="" className="pixel-mark" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {squares.map(square => <Branch key={square.turn} square={square} step={step} size={size} />)}
      <rect x={middle[0] * step} y={middle[1] * step} width={size} height={size} />
    </svg>
  );
}
