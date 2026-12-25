"use client";

import { useLinkStatus } from "next/link";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./Loaders.module.css";

// Three dots that open into Blym's star one after another, in the colour of the text beside them. The box is square,
// so the loader can stand in for an icon of the same size.
export function StarsLoader({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`${styles.stars} ${className}`} style={{ fontSize: size }}>
      <span /><span /><span />
    </span>
  );
}

// Inside a <Link> without prefetching: shows that the next page is on its way.
export function LinkLoader({ children, ...props }: { children?: ReactNode; size?: number; className?: string }) {
  return useLinkStatus().pending ? <StarsLoader {...props} /> : children;
}

type BlymState = "loading" | "ready" | "done" | "failed";

// How long he takes to come back from the pose he was caught in. The motion of the new state waits for it, see the delays in the CSS.
const BLEND_MS = 320;

function readPose(parts: Element[]) {
  return parts.map(part => {
    const { backgroundColor, clipPath, opacity, rotate, scale, translate } = getComputedStyle(part);
    const degrees = parseFloat(rotate) || 0;
    // Past the half of a turn it is shorter to finish it than to go back.
    return { offset: 0, backgroundColor, clipPath, opacity, rotate: `${degrees > 180 ? degrees - 360 : degrees}deg`, scale, translate };
  });
}

// For a whole panel or page that waits on one thing. Keep the same Blym on screen when the wait ends and change his state:
// he goes on from the pose he was caught in. Next to him, say what is happening or what went wrong.
export function BlymLoader({ state = "loading", size = 96, className = "" }: { state?: BlymState; size?: number; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  // The static page shows Blym before the scripts arrive. The one that replaces him carries on from the same moment of the spin.
  const [first] = useState(() => ({
    state,
    from: typeof document === "undefined" ? 0
      : -Number(document.querySelector(`.${styles.pose}`)?.getAnimations()[0]?.currentTime ?? 0),
  }));

  // The effect owns data-state after the first render, because the old pose has to be read before the new motion starts.
  useLayoutEffect(() => {
    const blym = root.current;
    if (!blym || blym.dataset.state === state) return;
    const parts = [...blym.querySelectorAll("span, path")];
    const pose = readPose(parts);
    blym.dataset.state = state;
    if (state === "loading") blym.style.setProperty("--from", `${BLEND_MS}ms`);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Starts the motion of the new state first. Chrome would otherwise put it on top of the blend for a few frames.
    blym.getAnimations({ subtree: true });
    // The body flows into the new pose, and the face changes at once halfway through.
    parts.forEach((part, index) => {
      part.animate([pose[index]], part instanceof SVGElement
        ? { duration: 160, easing: "steps(1)" }
        : { duration: BLEND_MS, easing: "cubic-bezier(.3, .4, .4, 1)" });
    });
  }, [state]);

  return (
    <span ref={root} aria-hidden="true" data-state={first.state} className={`${styles.blym} ${className}`}
      style={{ fontSize: size, "--from": `${first.from}ms` } as CSSProperties}>
      <span className={styles.pose}>
        <span className={styles.shade} />
        <span className={styles.turn}>
          <span className={styles.edge} />
          <span className={styles.body} />
          <svg className={styles.face} viewBox="-32 -32.5 64 64">
            <path className={styles.open} d="M-6-2V1M6-2V1" />
            <path className={styles.squint} d="M-7-3L-4-1-7 1M7-3L4-1 7 1" />
            <path className={styles.blink} d="M-8 0Q-6 3-4 0M4 0Q6 3 8 0" />
            <path className={styles.joy} d="M-8 1Q-6-3-4 1M4 1Q6-3 8 1" />
            <path className={styles.sad} d="M-7 2L-5.4-1.5M5.4-1.5L7 2" />
            <path className={styles.cheeks} d="M-12 4H-9M9 4H12" />
          </svg>
        </span>
      </span>
    </span>
  );
}
