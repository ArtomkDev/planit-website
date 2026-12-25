"use client";

import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useWinter } from "@/lib/winter";
import styles from "./Snowman.module.css";

function Figure({ throwing }: { throwing: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 104" fill="none" strokeLinecap="round" strokeLinejoin="round" className={throwing ? styles.throwing : undefined}>
      <path d="M25 66L9 55M15 59L8 63M14 58L13 50" stroke="#8a5a33" strokeWidth="3.4" />
      <path className={styles.arm} d="M69 66L86 51M80 56L89 58M81 55L80 46" stroke="#8a5a33" strokeWidth="3.4" />
      <path d="M47 50C67 50 75 64 75 79C75 95 65 103 47 103S19 95 19 79C19 64 27 50 47 50Z" fill="#b9d0ef" />
      <path d="M45 50C62 50 69 63 69 76C69 91 60 98 45 98S19 93 19 79C19 64 27 50 45 50Z" fill="#fbfdff" />
      <circle cx="47" cy="39" r="20" fill="#b9d0ef" />
      <circle cx="45" cy="37.500" r="18" fill="#fbfdff" />
      <path d="M31 51Q47 61 64 50L66 57Q48 69 29 58Z" fill="#6ae2c1" />
      <path d="M53 58L62 56L66 76L56 78Z" fill="#31b8a3" />
      <path d="M57.500 78L57 82M62 77L62.500 81" stroke="#31b8a3" strokeWidth="2.4" />
      <g className={styles.eyes} fill="#332236"><ellipse cx="39" cy="36" rx="2.600" ry="3.600" /><ellipse cx="54" cy="36" rx="2.600" ry="3.600" /></g>
      <path d="M46 40L62 44.500Q54 47 46 45.500Q43.500 42.500 46 40Z" fill="#ff8550" />
      <path d="M38 47Q42 50.500 47 50" stroke="#332236" strokeWidth="2" />
      <path d="M33 42L35.500 42.500" stroke="#ff91ac" strokeWidth="4" />
      <circle cx="43" cy="75" r="2.500" fill="#332236" /><circle cx="43" cy="86" r="2.500" fill="#332236" />
      <path d="M29 24C29 11 36 3 48 3C61 3 69 11 72 24C67 20 63 21 62 25Z" fill="#f55182" />
      <path d="M50 24C51 14 60 9 72 24C67 20 63 21 62 25Z" fill="#d93975" />
      <path d="M35 17Q38 10 45 8" stroke="#ff91ac" strokeWidth="3" />
      <circle cx="73" cy="26" r="5.500" fill="#fff9e9" />
      <rect x="24" y="20" width="43" height="9.500" rx="4.750" fill="#fff9e9" />
      <path d="M29 27.500Q45 25.500 62 27.500" stroke="#e8d9df" strokeWidth="2" />
    </svg>
  );
}

function Splash({ turn }: { turn: number }) {
  // The ragged edge goes around the centre, then the drips and loose drops hang from it.
  const noise = (value: number) => Math.abs(Math.sin(value * 12.9898 + turn * 78.233) * 43758.5453) % 1;
  const edge = Array.from({ length: 26 }, (_, i) => {
    const angle = (i + noise(i + 50) * .7) / 26 * Math.PI * 2;
    const reach = i % 2 ? 56 + noise(i) * 12 : 62 + noise(i) ** 2 * 44;
    return [110 + Math.cos(angle) * reach, 100 + Math.sin(angle) * reach * .9];
  });
  const middle = (i: number) => {
    const [a, b] = [edge[i % edge.length], edge[(i + 1) % edge.length]];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  const blob = `M${middle(edge.length - 1)}${edge.map(([x, y], i) => `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle(i)}`).join("")}Z`;

  return (
    <svg viewBox="0 0 220 250" fill="none" strokeLinecap="round" className={styles.splash}>
      <g stroke="#b9d0ef" strokeWidth="13"><path d="M76 140V186M112 150V222M143 138V172" /></g>
      <path d={blob} fill="#b9d0ef" transform="translate(2 6)" />
      <g stroke="#fbfdff" strokeWidth="8"><path d="M74 138V180M110 148V215M141 136V166" /></g>
      <path d={blob} fill="#fbfdff" />
      <path d="M70 82Q80 60 104 57" stroke="#fff" strokeWidth="7" />
      <g fill="#fbfdff" stroke="#b9d0ef" strokeWidth="1.500">
        <circle cx="20" cy="70" r="7" /><circle cx="34" cy="38" r="4" /><circle cx="196" cy="52" r="8" /><circle cx="205" cy="118" r="5" /><circle cx="28" cy="148" r="5.500" /><circle cx="128" cy="10" r="5" />
      </g>
    </svg>
  );
}

type Throw = { id: number; fromX: number; fromY: number; toX: number; toY: number; turn: number };

export function Snowman() {
  const t = useTranslations("Footer");
  const winter = useWinter();
  const reduceMotion = useReducedMotion();
  const [shot, setShot] = useState<Throw | null>(null);
  if (!winter) return null;
  if (reduceMotion) return <span className={styles.snowman}><Figure throwing={false} /></span>;

  return (
    <>
      <button type="button" aria-label={t("snowman")} title={t("snowman")} className={styles.snowman}
        onClick={event => {
          const box = event.currentTarget.getBoundingClientRect();
          setShot(previous => ({
            id: (previous?.id ?? 0) + 1,
            turn: Math.random() * 6,
            fromX: box.left + box.width * .9,
            fromY: box.top + box.height * .45,
            toX: window.innerWidth * (.3 + Math.random() * .4),
            toY: window.innerHeight * (.28 + Math.random() * .2),
          }));
        }}>
        <Figure key={shot?.id} throwing={Boolean(shot)} />
      </button>
      {shot && createPortal(
        <div key={shot.id} aria-hidden="true" data-snow-hit="" className={styles.hit} onAnimationEnd={event => {
          if (event.target === event.currentTarget) setShot(null);
        }} style={{
          left: shot.toX, top: shot.toY,
          "--from-x": `${shot.fromX - shot.toX}px`, "--from-y": `${shot.fromY - shot.toY}px`,
        } as CSSProperties}>
          <span className={styles.ball} />
          <Splash turn={shot.turn} />
        </div>, document.body)}
    </>
  );
}
