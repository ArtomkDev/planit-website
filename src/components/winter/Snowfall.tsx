"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/providers/ThemeProvider";
import { onAmbientFrame } from "@/lib/ambient-clock";
import { useWinter } from "@/lib/winter";

const STEP = 5;
const SURVEY_EVERY = 500;
const CONTROLS = "a, button, input, select, textarea, label, summary, [role='button']";
const COLORS = {
  light: { flake: "#8fb3e2", snow: "#ffffff", dusk: "#d9e7fa", shade: "#b4cdef", line: "#a3c1e9", haze: "#edf3fc" },
  dark: { flake: "#e3eeff", snow: "#f8fbff", dusk: "#d3e2f8", shade: "#96b3de", line: "", haze: "#4b6391" },
};

type Drift = { limits: Float32Array; heights: Float32Array; hang: Float32Array; base: Float32Array };
type Surface = Drift & {
  element: HTMLElement; ground: boolean; from: number; radius: number; cos: number; sin: number; depth: number; x: number; y: number;
  /** Surfaces lying on top of this one, such as the phone on the sheet. */
  above: Surface[];
};
type Flake = { x: number; y: number; near: number; phase: number; crystal: boolean };
type Crumb = { x: number; y: number; vx: number; vy: number; radius: number; life: number; stuck: boolean };
type Ball = { fromX: number; fromY: number; x: number; y: number; age: number };
type Point = [x: number, y: number];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function createDrift(element: HTMLElement, depth: number, from: number, radius: number, ground: boolean): Drift {
  const width = element.offsetWidth;
  const length = width - from * 2;
  const count = Math.max(4, Math.round(length / STEP) + 1);
  const seed = Math.random() * 100;
  const limits = new Float32Array(count);
  const hang = new Float32Array(count);
  const base = new Float32Array(count);
  // Things that stick out of the sheet, such as a paper clip, keep a clear spot around them.
  const gaps = [...element.querySelectorAll<HTMLElement>("[data-snow-gap]")]
    .map(gap => (gap.getBoundingClientRect().left + gap.getBoundingClientRect().right) / 2 - element.getBoundingClientRect().left);

  for (let i = 0; i < count; i++) {
    const along = length * i / (count - 1);
    const u = from + along;
    const edge = Math.min(along, length - along);
    const corner = Math.max(0, radius - Math.min(u, width - u));
    base[i] = radius - Math.sqrt(radius * radius - corner * corner);
    const swell = .5 + .27 * Math.sin(seed + u / 71) + .15 * Math.sin(seed * 2.3 + u / 33) + .08 * Math.sin(seed * 5 + u / 17);
    const clear = gaps.reduce((space, gap) => Math.min(space, clamp((Math.abs(u - gap) - 13) / 16)), 1);
    const taper = ground ? 1 : Math.sqrt(clamp(edge / (depth * 1.7))) * clear;
    limits[i] = depth * clamp(swell, .22) * taper;
    hang[i] = ground ? 0 : depth * (.1 + .3 * Math.sin(seed * 3 + u / 19 + Math.sin(u / 43) * 1.6) ** 2) * taper;
  }
  return { limits, hang, base, heights: limits.map(limit => limit * .85) };
}

function trace(path: Path2D, points: Point[], start: "move" | "line") {
  if (start === "move") path.moveTo(...points[0]);
  else path.lineTo(...points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    path.quadraticCurveTo(...points[i], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
  }
  path.lineTo(...points[points.length - 1]);
}

type Props = {
  /** Sections narrower than the page keep their drifts without a visible column of falling snow. */
  falling?: boolean;
};

/**
 * Snow for the nearest positioned parent. It settles on [data-snow], where the value is the deepest
 * drift in pixels, and stays out of [data-snow-shelter] so text keeps a calm background.
 */
export function Snowfall({ falling = true }: Props) {
  const winter = useWinter();
  return winter ? <SnowCanvas falling={falling} /> : null;
}

function SnowCanvas({ falling }: Required<Props>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !scene || !context) return;

    const colors = COLORS[theme];
    const drifts = new WeakMap<Element, Drift>();
    let surfaces: Surface[] = [];
    let shelters: HTMLElement[] = [];
    let boxes: { left: number; top: number; right: number; bottom: number }[] = [];
    let flakes: Flake[] = [];
    let crumbs: Crumb[] = [];
    let balls: Ball[] = [];
    let width = 0;
    let height = 0;
    let scale = 1;
    let stopClock: (() => void) | null = null;
    let last = 0;
    let surveyed = 0;
    let visible = false;

    const survey = () => {
      const bounds = canvas.getBoundingClientRect();
      const nextScale = Math.min(2, window.devicePixelRatio || 1);
      if (width !== bounds.width || height !== bounds.height || scale !== nextScale) {
        ({ width, height } = bounds);
        scale = nextScale;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const count = reduceMotion || !falling ? 0 : Math.min(130, Math.round(width * height / 8500));
        flakes = Array.from({ length: count }, () => {
          const near = Math.random() ** 1.6;
          return { x: Math.random() * width, y: Math.random() * height, near, phase: Math.random() * 6.28, crystal: near > .55 && Math.random() < .4 };
        });
      }

      const elements = [...scene.querySelectorAll<HTMLElement>("[data-snow], [data-snow-shelter]")].filter(element => element.offsetWidth);
      shelters = elements.filter(element => element.offsetHeight);
      surfaces = elements.filter(element => element.dataset.snow).map(element => {
        const style = getComputedStyle(element);
        const angle = (parseFloat(style.rotate) || 0) * Math.PI / 180;
        const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, element.offsetHeight / 2);
        const depth = Number(element.dataset.snow);
        const ground = !element.offsetHeight;
        const from = radius * .3;
        const count = Math.max(4, Math.round((element.offsetWidth - from * 2) / STEP) + 1);
        let drift = drifts.get(element);
        if (drift?.heights.length !== count) {
          drift = createDrift(element, depth, from, radius, ground);
          drifts.set(element, drift);
        }
        return { ...drift, element, ground, from, radius, depth, cos: Math.cos(angle), sin: Math.sin(angle), x: 0, y: 0, above: [] };
      });
      surfaces.forEach((surface, i) => {
        surface.above = surfaces.slice(i + 1).filter(other => !other.ground && !surface.element.contains(other.element));
      });
    };

    // Positions are read on every frame so the snow rides along when a sheet or a button moves.
    const locate = () => {
      const origin = canvas.getBoundingClientRect();
      boxes = shelters.map(element => {
        const bounds = element.getBoundingClientRect();
        return { left: bounds.left - origin.left, top: bounds.top - origin.top, right: bounds.right - origin.left, bottom: bounds.bottom - origin.top };
      });
      for (const surface of surfaces) {
        const bounds = surface.element.getBoundingClientRect();
        // The bounding box of a tilted sheet shares its centre, so its top edge is found from there.
        const halfWidth = surface.element.offsetWidth / 2;
        const halfHeight = surface.element.offsetHeight / 2;
        surface.x = (bounds.left + bounds.right) / 2 - origin.left - halfWidth * surface.cos + halfHeight * surface.sin;
        surface.y = (bounds.top + bounds.bottom) / 2 - origin.top - halfWidth * surface.sin - halfHeight * surface.cos;
      }
    };

    const covered = ({ above }: Surface, x: number, y: number) => above.some(({ element, x: left, y: top, cos, sin }) => {
      const along = (x - left) * cos + (y - top) * sin;
      const below = (y - top) * cos - (x - left) * sin;
      return along > 0 && along < element.offsetWidth && below > 0 && below < element.offsetHeight;
    });

    const crumble = (x: number, y: number, vx: number, vy: number, stuck = false) => {
      if (crumbs.length < 220) crumbs.push({
        x, y, vx, vy, stuck, radius: stuck ? 3 + Math.random() * 5 : 1 + Math.random() * 2.2, life: stuck ? 1.6 : .7 + Math.random() * .6,
      });
    };

    // Snow near the point slides off and leaves a soft hollow behind.
    const brush = (x: number, y: number, radius: number, vx: number) => {
      for (const surface of surfaces) {
        const { x: left, y: top, cos, sin, from, base, heights, depth } = surface;
        const along = (x - left) * cos + (y - top) * sin - from;
        const above = (x - left) * sin - (y - top) * cos;
        if (above < -radius || above > depth + radius * .7 || covered(surface, x, y)) continue;
        const first = Math.max(0, Math.ceil((along - radius * 1.8) / STEP));
        const final = Math.min(heights.length - 1, Math.floor((along + radius * 1.8) / STEP));
        for (let i = first; i <= final; i++) {
          const lost = heights[i] * Math.exp(-2 * ((i * STEP - along) / radius) ** 2);
          heights[i] -= lost;
          if (Math.random() > lost * .3) continue;
          const u = from + i * STEP;
          const v = heights[i] + lost * Math.random() - base[i];
          crumble(left + u * cos + v * sin, top + u * sin - v * cos, vx + (Math.random() - .5) * 80, -30 - Math.random() * 80);
        }
      }
    };

    const shelterFade = (x: number, y: number) => {
      const edge = Math.min(56, width * .04);
      return boxes.reduce((opacity, box) => {
        const distance = Math.max(box.left - x, x - box.right, box.top - y, y - box.bottom);
        return Math.min(opacity, clamp(distance / edge));
      }, 1);
    };

    const settle = (flake: Flake, previousY: number) => {
      for (const surface of surfaces) {
        const { x, y, cos, sin, from, base, heights, limits } = surface;
        const i = Math.round(((flake.x - x) / cos - from) / STEP);
        if (i < 0 || i >= heights.length || heights[i] >= limits[i]) continue;
        const line = y + (from + i * STEP) * sin + (base[i] - heights[i]) * cos;
        if (previousY > line || flake.y < line || covered(surface, flake.x, line)) continue;
        for (let near = Math.max(0, i - 3); near <= Math.min(heights.length - 1, i + 3); near++) {
          heights[near] = Math.min(limits[near], heights[near] + (.4 + flake.near) * Math.exp(-((near - i) ** 2) / 3));
        }
        return true;
      }
      return false;
    };

    const drawGround = ({ x, y, heights, limits, depth }: Surface) => {
      const page = getComputedStyle(canvas).getPropertyValue("--site-bg");
      const slope = (shift: number, rise: number) => {
        const path = new Path2D();
        const count = heights.length;
        // The far dune borrows its outline from another stretch but melts away exactly where the snow is brushed.
        trace(path, Array.from(heights, (height, i): Point =>
          [x + i * STEP, y - limits[(i + shift) % count] * height / limits[i] * rise]), "move");
        path.lineTo(x + width + STEP, y + 1);
        path.lineTo(x, y + 1);
        return path;
      };
      // A farther dune shows behind the near one. Both melt into the page below.
      for (const [color, layer] of [[colors.shade, slope(Math.round(heights.length * .37), 1.12)], [colors.snow, slope(0, .82)]] as const) {
        const fill = context.createLinearGradient(0, y - depth, 0, y);
        fill.addColorStop(0, color);
        fill.addColorStop(.3, color);
        fill.addColorStop(.72, colors.haze);
        fill.addColorStop(1, page);
        context.fillStyle = fill;
        context.fill(layer);
      }
    };

    const drawDrift = (surface: Surface) => {
      const { x, y, cos, sin, from, base, heights, hang } = surface;
      const crest: Point[] = [];
      const fringe: Point[] = [];
      const rim: Point[] = [];
      for (let i = 0; i < heights.length; i++) {
        const u = from + i * STEP;
        const cover = clamp(heights[i] / 3);
        const lower = base[i] + hang[i] * cover;
        crest.push([u, base[i] - heights[i]]);
        fringe.unshift([u, lower]);
        rim.unshift([u, Math.max(base[i] - heights[i], lower - cover * (1.4 + heights[i] * .2))]);
      }
      const body = new Path2D();
      trace(body, crest, "move");
      const light = new Path2D(body);
      trace(body, fringe, "line");
      trace(light, rim, "line");

      context.save();
      // The canvas is over the whole scene, so the part of the drift behind another surface is cut away.
      for (const cover of surface.above) {
        const outline = new Path2D();
        outline.roundRect(0, 0, cover.element.offsetWidth, cover.element.offsetHeight, cover.radius);
        const outside = new Path2D();
        outside.rect(-width, -height, width * 3, height * 3);
        outside.addPath(outline, new DOMMatrix([cover.cos, cover.sin, -cover.sin, cover.cos, cover.x, cover.y]));
        context.clip(outside, "evenodd");
      }
      context.transform(cos, sin, -sin, cos, x, y);
      context.fillStyle = colors.shade;
      context.fill(body);
      const volume = context.createLinearGradient(0, -surface.depth * .7, 0, surface.depth * .4);
      volume.addColorStop(0, colors.snow);
      volume.addColorStop(1, colors.dusk);
      context.fillStyle = volume;
      context.fill(light);
      if (colors.line) {
        // A thin contour keeps white snow readable on a white page.
        context.strokeStyle = colors.line;
        context.lineWidth = 1;
        const outline = new Path2D();
        let run: Point[] = [];
        for (let i = 0; i <= crest.length; i++) {
          if (i < crest.length && heights[i] > .8) run.push(crest[i]);
          else {
            if (run.length > 1) trace(outline, run, "move");
            run = [];
          }
        }
        context.stroke(outline);
      }
      context.restore();
    };

    const circle = (x: number, y: number, radius: number) => {
      context.beginPath();
      context.arc(x, y, radius, 0, 6.2832);
      context.fill();
    };

    const drawFlakes = (seconds: number, now: number) => {
      const wind = Math.sin(now / 5200) * 12;
      context.fillStyle = context.strokeStyle = colors.flake;
      context.lineCap = "round";
      for (const flake of flakes) {
        const previousY = flake.y;
        flake.y += (22 + flake.near * 46) * seconds;
        flake.x += (wind + Math.sin(now / 1300 + flake.phase) * 13) * (.5 + flake.near) * seconds;
        if (flake.y > height + 8 || settle(flake, previousY)) {
          flake.y = -8;
          flake.x = Math.random() * width;
        }
        if (flake.x < -8) flake.x = width + 7;
        else if (flake.x > width + 8) flake.x = -7;

        const opacity = shelterFade(flake.x, flake.y) * (.35 + flake.near * .55);
        if (opacity <= 0) continue;
        context.globalAlpha = opacity;
        if (!flake.crystal) {
          circle(flake.x, flake.y, 1 + flake.near * 2);
          continue;
        }
        const radius = 3.5 + flake.near * 3;
        context.lineWidth = 1.2;
        context.beginPath();
        for (let arm = 0; arm < 6; arm++) {
          const angle = flake.phase + now / 2600 + arm * Math.PI / 3;
          const point = (turn: number, reach: number): Point =>
            [flake.x + Math.cos(angle + turn) * radius * reach, flake.y + Math.sin(angle + turn) * radius * reach];
          context.moveTo(flake.x, flake.y);
          context.lineTo(...point(0, 1));
          context.moveTo(...point(.34, .88));
          context.lineTo(...point(0, .56));
          context.lineTo(...point(-.34, .88));
        }
        context.stroke();
      }
      context.globalAlpha = 1;
    };

    const drawBalls = (seconds: number) => {
      balls = balls.filter(ball => {
        ball.age += seconds / .44;
        if (ball.age >= 1) {
          for (let i = 0; i < 32; i++) {
            const angle = Math.random() * 6.28;
            const reach = Math.random();
            crumble(ball.x + Math.cos(angle) * reach * 15, ball.y + Math.sin(angle) * reach * 13,
              Math.cos(angle) * 170 * reach, Math.sin(angle) * 140 * reach - 60, i < 13);
          }
          brush(ball.x, ball.y, 30, 0);
          return false;
        }
        const x = ball.fromX + (ball.x - ball.fromX) * ball.age;
        const y = ball.fromY + (ball.y - ball.fromY) * ball.age - Math.sin(ball.age * Math.PI) * 60;
        const radius = 14 - ball.age * 5;
        context.fillStyle = colors.shade;
        circle(x, y, radius);
        context.fillStyle = colors.snow;
        circle(x - radius * .16, y - radius * .18, radius * .78);
        return true;
      });
    };

    const drawCrumbs = (seconds: number) => {
      crumbs = crumbs.filter(crumb => {
        crumb.life -= seconds;
        if (crumb.life <= 0) return false;
        if (crumb.stuck) crumb.y += 9 * seconds;
        else {
          crumb.vy += 520 * seconds;
          crumb.x += crumb.vx * seconds;
          crumb.y += crumb.vy * seconds;
        }
        return true;
      });
      // Two passes let the pieces of one splash merge into a single shape.
      for (const [color, inset] of [[colors.shade, 0], [colors.snow, .9]] as const) {
        context.fillStyle = color;
        for (const crumb of crumbs) {
          context.globalAlpha = clamp(crumb.life * 2.5);
          circle(crumb.x, crumb.y - inset * .6, Math.max(.3, crumb.radius - inset));
        }
      }
      context.globalAlpha = 1;
    };

    const draw = (seconds: number, now: number) => {
      locate();
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      drawFlakes(seconds, now);
      for (const surface of surfaces) {
        const { heights, limits } = surface;
        for (let i = 0; i < heights.length; i++) heights[i] += (limits[i] - heights[i]) * seconds * .035;
        if (surface.ground) drawGround(surface);
        else drawDrift(surface);
      }
      drawBalls(seconds);
      drawCrumbs(seconds);
    };

    const animate = (now: number) => {
      // The clock may tick once more after React has taken the page away.
      if (!canvas.isConnected) return;
      if (now - surveyed > SURVEY_EVERY) {
        surveyed = now;
        survey();
      }
      draw(Math.min(.06, (now - last) / 1000), now);
      last = now;
    };
    const sync = () => {
      stopClock?.();
      stopClock = null;
      if (visible && !document.hidden && !reduceMotion) {
        last = performance.now();
        stopClock = onAmbientFrame(animate);
      }
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !visible) return;
      const origin = canvas.getBoundingClientRect();
      brush(event.clientX - origin.left, event.clientY - origin.top, 15, clamp(event.movementX * 14, -150, 150));
    };
    const toss = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(CONTROLS)) return;
      if (window.getSelection()?.isCollapsed === false || balls.length > 5) return;
      const origin = canvas.getBoundingClientRect();
      const x = event.clientX - origin.left;
      balls.push({
        x, y: event.clientY - origin.top, age: 0,
        fromX: x + (x > width / 2 ? -1 : 1) * Math.min(260, width * .4),
        fromY: Math.min(height, window.innerHeight - origin.top),
      });
    };

    const redraw = () => {
      survey();
      draw(0, performance.now());
    };
    redraw();
    const resize = new ResizeObserver(redraw);
    resize.observe(scene);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewport.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    if (!reduceMotion) {
      scene.addEventListener("pointermove", move, { passive: true });
      scene.addEventListener("click", toss);
    }
    return () => {
      stopClock?.();
      resize.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("click", toss);
    };
  }, [reduceMotion, theme, falling]);

  return <canvas ref={canvasRef} aria-hidden="true" data-snowfall="" className="pointer-events-none absolute inset-0 z-30 h-full w-full" />;
}
