import { useId } from "react";
import styles from "./AssistantMark.module.css";

const star = "M0 -5Q.8 -.8 5 0Q.8 .8 0 5Q-.8 .8 -5 0Q-.8 -.8 0 -5Z";

function Light({ id, colors }: { id: string; colors: [string, string, string] }) {
  return (
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="58" cy="15" r="73">
      <stop offset="0" stopColor={colors[0]} />
      <stop offset=".42" stopColor={colors[1]} />
      <stop offset=".75" stopColor={colors[2]} stopOpacity=".68" />
      <stop offset="1" stopColor={colors[2]} stopOpacity="0" />
    </radialGradient>
  );
}

// The assistant's planet from the app (AssistantMark.jsx): same geometry, colours and moods.
export function AssistantMark({ state, className }: { state: "idle" | "listening" | "thinking" | "answered"; className?: string }) {
  const id = useId();
  const ring = { fill: "none", stroke: "#d9d2ff", strokeOpacity: 0.7, strokeWidth: 2.6 };
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" data-loop="" data-state={state} className={`${styles.mark} ${className ?? ""}`}>
      <defs>
        <Light id={id + "warm"} colors={["#FFDA84", "#f45b8a", "#C22AF2"]} />
        <Light id={id + "cool"} colors={["#CCFFF6", "#3ef7d2", "#185CFF"]} />
        <radialGradient id={id + "depth"}>
          <stop offset="0" stopColor="#25125F" stopOpacity=".54" />
          <stop offset=".4" stopColor="#28136D" stopOpacity=".35" />
          <stop offset=".84" stopColor="#28136D" stopOpacity="0" />
          <stop offset="1" stopColor="#FFF8FF" stopOpacity=".16" />
        </radialGradient>
        <clipPath id={id + "disc"}><circle cx="50" cy="50" r="50" /></clipPath>
      </defs>
      <g className={styles.body}>
        <g className={styles.ring}>
          <g transform="rotate(-16 24 24)">
            <path d="M1.5 24A22.5 6.2 0 0 1 46.5 24" {...ring} />
            <g transform="translate(24 24)"><path d={star} fill="#fff" className={`${styles.star} ${styles.far}`} /></g>
          </g>
        </g>
        <g transform="translate(9.5 9.5) scale(.29)" clipPath={`url(#${id}disc)`}>
          <rect width="100" height="100" fill="#5636CE" />
          <circle cx="58" cy="15" r="73" fill={`url(#${id}warm)`} className={styles.warm} />
          <circle cx="58" cy="15" r="73" fill={`url(#${id}cool)`} className={styles.cool} />
          <circle cx="50" cy="50" r="50" fill={`url(#${id}depth)`} />
          <path d="M11 37Q17 11 47 7Q24 14 18 30Q14 39 11 37Z" fill="#fff" opacity=".2" />
        </g>
        <g className={styles.eyes}>
          <g className={styles.blink}>
            <ellipse cx="19.8" cy="22" rx="2" ry="3" fill="#fff" />
            <ellipse cx="28.2" cy="22" rx="2" ry="3" fill="#fff" />
          </g>
        </g>
        <path d="M18.2 23.8L22.4 28L30.2 20.2" fill="none" stroke="#fff" strokeWidth="3.6"
          strokeLinecap="round" strokeLinejoin="round" className={styles.check} />
        <g className={styles.ring}>
          <g transform="rotate(-16 24 24)">
            <path d="M1.5 24A22.5 6.2 0 0 0 46.5 24" {...ring} />
            <g transform="translate(24 24)"><path d={star} fill="#fff" className={styles.star} /></g>
          </g>
        </g>
      </g>
    </svg>
  );
}
