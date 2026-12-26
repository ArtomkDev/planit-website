import { Check, PencilSimple } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { INITIAL_SCHEDULE_CODE } from "@/lib/schedule-code-animation";
import { Ink, inkAt } from "@/components/motion/Ink";
import styles from "./GuideSketches.module.css";

export function PenNumber({ number }: { number: number }) {
  return (
    <span aria-hidden="true" className={styles.number}>
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <Ink d="M27 5C15 1 4 9 4 20s9 17 18 16 15-9 14-18S28 4 17 6" at={number * 260 - 160} total={520} />
      </svg>
      {number}
    </span>
  );
}

export function ScanSketch() {
  const t = useTranslations("Hero.preview");
  return (
    <div aria-hidden="true" data-ink="" className={styles.scan}>
      <div className={`ink-drop taped ${styles.sheet}`}>
        <b>{t("days.mon")}</b>
        {(["focus", "sync", "creative"] as const).map((id, i) => (
          <p key={id} className="ink-write" style={inkAt(480 + i * 170)}><span>{t(`items.${id}.time`)}</span>{t(`items.${id}.title`)}</p>
        ))}
      </div>
    </div>
  );
}

export function ChatSketch() {
  const t = useTranslations("Hero.examples");
  const mark = (at: number) => function Mark(chunks: ReactNode) { return <mark className="ink-mark" style={inkAt(at)}>{chunks}</mark>; };
  return (
    <div aria-hidden="true" data-ink="" className={styles.chat}>
      <p className="ink-rise">{t.rich("homework.request", { date: mark(420), task: mark(680) })}</p>
      <ul>
        {(["first", "second"] as const).map(id => (
          <li key={id} className="ink-rise" style={inkAt(id === "first" ? 1000 : 1130)}><i>{id === "first" && <Check weight="bold" size={13} className="ink-write" style={inkAt(1500, 260)} />}</i>{t(`homework.${id}`)}</li>
        ))}
      </ul>
    </div>
  );
}

export function CodeSketch() {
  const t = useTranslations("AppShowcase.preview.sharing");
  return (
    <div aria-hidden="true" data-ink="" className={`taped ink-drop ${styles.code}`}>
      <span>{t("message")}</span>
      <b className="ink-write" style={inkAt(560, 700)}>{INITIAL_SCHEDULE_CODE}</b>
      <svg viewBox="0 0 150 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <Ink d="M3 7c32-5 88-5 142-3M22 10c30-3 62-3 96-2" at={1240} total={460} />
      </svg>
    </div>
  );
}

export function SlotsSketch() {
  const t = useTranslations("Hero.preview.items");
  return (
    <div aria-hidden="true" data-ink="" className={styles.slots}>
      <span>{t("focus.time")}</span><p className="ink-write" style={inkAt(150, 520)}>{t("focus.title")}</p>
      <span>{t("sync.time")}</span><p className="ink-write" style={inkAt(480, 520)}>{t("sync.title")}</p>
      <span>{t("creative.time")}</span><p className="ink-rise" style={inkAt(840)}><PencilSimple weight="fill" size={26} className="ink-ring" style={inkAt(1200)} /></p>
    </div>
  );
}

export function WeeksSketch({ current = false }: { current?: boolean }) {
  const t = useTranslations("Why.week");
  const cards = useTranslations("DecorativeCards");
  return (
    <div aria-hidden="true" data-ink="" className={`taped ink-drop ${styles.weeks}`}>
      {[1, 2].map(number => (
        <p key={number}>
          <span className={styles.week}>
            {t("label", { number })}
            {(current || number === 2) && (
              <svg viewBox="0 0 100 36" preserveAspectRatio="none" fill="none">
                <Ink d="M78 5C46-1 8 4 5 18C3 32 40 35 66 32C92 29 99 12 74 6C62 3 44 3 30 6" at={520} total={620} />
              </svg>
            )}
          </span>
          <span>{cards.raw("subjects")[3]}<br /><small>{cards.raw("types")[number === 1 ? 0 : 2]}</small></span>
        </p>
      ))}
    </div>
  );
}
