"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import {
  AppWindow, ArrowLeft, ArrowRight, ArrowsLeftRight, BellRinging,
  Check, CloudArrowUp, DeviceMobile, FileArrowDown, FilePdf,
  Image as ImageIcon, Paperclip, ShareNetwork,
} from "@phosphor-icons/react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { staggerContainer } from "@/lib/framer-variants";
import { BentoCard, ProximityBlock } from "@/components/ui/BentoCard";
import { AccentRule } from "@/components/ui/AccentRule";
import { AnimatedScheduleCode } from "@/components/ui/AnimatedScheduleCode";
import { FeaturePreviewMotion } from "@/components/ui/FeaturePreviewMotion";
import previewStyles from "./feature-preview.module.css";

const cards = [
  { id: "sharing", Icon: ShareNetwork, tone: "text-amber-500", color: "245, 158, 11" },
  { id: "exports", Icon: FileArrowDown, tone: "text-indigo-500", color: "99, 102, 241" },
  { id: "reminders", Icon: BellRinging, tone: "text-cyan-500", color: "6, 182, 212" },
  { id: "materials", Icon: Paperclip, tone: "text-emerald-500", color: "16, 185, 129" },
  { id: "widgets", Icon: AppWindow, tone: "text-rose-500", color: "244, 63, 94" },
  { id: "sync", Icon: CloudArrowUp, tone: "text-violet-500", color: "139, 92, 246" },
] as const;

type FeatureId = (typeof cards)[number]["id"];

const previewIntroDelay: Record<FeatureId, number> = {
  sharing: 0, exports: 400, reminders: 650, materials: 0, widgets: 180, sync: 360,
};

const formats = ["PDF", "DOCX", "XLSX", "CSV", "TXT", "JSON"] as const;
const attachments = [
  { id: "file", Icon: FilePdf },
  { id: "photo", Icon: ImageIcon },
] as const;
const widgetTimes = ["09:00 – 10:30", "10:40 – 12:10", "12:20 – 13:50"];

function FeaturePreview({ id, accentColor }: { id: FeatureId; accentColor: string }) {
  const t = useTranslations("AppShowcase.preview");
  const [format, setFormat] = useState<(typeof formats)[number] | null>(null);
  const [attachment, setAttachment] = useState<(typeof attachments)[number]["id"] | null>(null);
  const [classIndex, setClassIndex] = useState(0);
  const [reminderVisible, setReminderVisible] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"both" | "syncing" | "synced">("both");
  const [animationRun, setAnimationRun] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function testReminder() {
    window.clearTimeout(timer.current);
    setAnimationRun((run) => run + 1);
    setReminderVisible(true);
    timer.current = window.setTimeout(() => setReminderVisible(false), 3500);
  }

  function runSync() {
    window.clearTimeout(timer.current);
    setAnimationRun((run) => run + 1);
    setSyncStatus("syncing");
    timer.current = window.setTimeout(() => {
      setSyncStatus("synced");
      timer.current = window.setTimeout(() => setSyncStatus("both"), 3500);
    }, 1100);
  }

  function cycleClass(direction: number) {
    setClassIndex((index) => (index + direction + widgetTimes.length) % widgetTimes.length);
  }

  return (
    <FeaturePreviewMotion accentColor={accentColor} animate={id !== "sharing"} interactive delay={previewIntroDelay[id]}>
      {id === "sharing" && (
        <>
          <div className="flex items-center justify-between gap-2 text-xs text-site-muted">
            <span>{t("sharing.label")}</span><span>{t("example")}</span>
          </div>
          <AnimatedScheduleCode />
          <p className="text-xs text-site-muted">{t("sharing.caption")}</p>
        </>
      )}
      {id === "exports" && (
        <>
          <p className="text-xs text-site-muted">{t("exports.label")}</p>
          <div className="flex flex-wrap gap-2">
            {formats.map((item, index) => (
              <button
                key={item}
                type="button"
                aria-pressed={format === item}
                aria-label={t("exports.selectFormat", { format: item })}
                onClick={() => setFormat(item)}
                style={{ "--item-delay": `${index * 85}ms` } as CSSProperties}
                className={`${previewStyles.control} ${previewStyles.format} rounded-full border border-site-border bg-site-surface px-2 py-1.5 font-mono text-xs font-bold`}
              >
                {item}
              </button>
            ))}
          </div>
          <p role="status" className="flex items-center gap-1.5 text-xs text-site-muted">
            {format ? (
              <>
                <Check size={14} className={`${previewStyles.accent} shrink-0`} aria-hidden="true" />
                {t("exports.ready", { file: `schedule-2026.${format.toLowerCase()}` })}
              </>
            ) : t("exports.caption")}
          </p>
        </>
      )}
      {id === "reminders" && (
        <>
          <button
            type="button"
            aria-label={t("reminders.testRing")}
            onClick={testReminder}
            className={`${previewStyles.control} flex w-full items-center gap-3 rounded-lg text-start`}
          >
            <BellRinging
              key={animationRun}
              size={24}
              className={`${reminderVisible ? previewStyles.ringing : previewStyles.bell} ${previewStyles.accent} shrink-0`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-site-muted">{t("reminders.label")}</span>
              <span className="mt-2 flex items-center gap-3 font-mono text-lg font-bold">
                <span>08:30</span><ArrowRight size={16} className="shrink-0 text-site-muted" aria-hidden="true" /><span>09:00</span>
              </span>
              <span className="mt-1 block text-xs text-site-muted">{t("reminders.caption")}</span>
            </span>
          </button>
          <p role="status">
            {reminderVisible && <span className={previewStyles.statusPill}>{t("reminders.alert")}</span>}
          </p>
        </>
      )}
      {id === "materials" && (
        <>
          {attachments.map(({ id: item, Icon }) => {
            const name = t(`materials.${item}`);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={attachment === item}
                aria-label={t("materials.openAttachment", { name })}
                onClick={() => setAttachment(item)}
                className={`${previewStyles.control} ${previewStyles.material} flex w-full items-center gap-3 rounded-lg border border-site-border px-2 text-start`}
              >
                <Icon size={25} className={`${item === "file" ? previewStyles.accent : "text-site-muted"} shrink-0`} aria-hidden="true" />
                <span className="min-w-0 break-words text-sm font-semibold">{name}</span>
              </button>
            );
          })}
          <p role="status" className="text-xs text-site-muted">
            {attachment && t("materials.savedWithClass")}
          </p>
        </>
      )}
      {id === "widgets" && (
        <>
          <div className="flex items-center justify-between gap-3 text-xs text-site-muted">
            <button
              type="button"
              aria-label={t("widgets.prevClass")}
              onClick={() => cycleClass(-1)}
              className={`${previewStyles.control} grid w-11 place-items-center rounded-lg`}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <span>{t("widgets.today")}</span>
            <button
              type="button"
              aria-label={t("widgets.nextClass")}
              onClick={() => cycleClass(1)}
              className={`${previewStyles.control} grid w-11 place-items-center rounded-lg`}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div role="status" className={`${previewStyles.widgetLesson} ${previewStyles.accentBorder} border-l-2 pl-3`}>
            <p className="text-sm font-bold">{(t.raw("widgets.subjects") as string[])[classIndex]}</p>
            <p className="mt-1 font-mono text-xs text-site-muted">{widgetTimes[classIndex]}</p>
          </div>
        </>
      )}
      {id === "sync" && (
        <>
          <button
            type="button"
            aria-label={t("sync.trigger")}
            onClick={runSync}
            data-highlighted={syncStatus !== "both" || undefined}
            className={`${previewStyles.control} flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-2 text-xs text-site-muted`}
          >
            <span className="flex items-center gap-1.5"><DeviceMobile size={18} className="shrink-0" aria-hidden="true" />{t("sync.local")}</span>
            <ArrowsLeftRight
              key={animationRun}
              size={18}
              className={`${syncStatus === "syncing" ? previewStyles.syncing : previewStyles.syncArrow} ${previewStyles.accent} shrink-0`}
              aria-hidden="true"
            />
            <span className="flex items-center gap-1.5">
              <CloudArrowUp size={18} className={`${previewStyles.syncCloud} ${previewStyles.accent} shrink-0`} aria-hidden="true" />
              {t("sync.cloud")}
            </span>
          </button>
          <p role="status" className="flex items-center justify-center gap-2 border-t border-site-border pt-3 text-sm font-bold">
            {syncStatus !== "syncing" && <Check size={17} className={`${previewStyles.accent} shrink-0`} aria-hidden="true" />}
            {t(`sync.${syncStatus}`)}
          </p>
        </>
      )}
    </FeaturePreviewMotion>
  );
}

export function AppShowcase() {
  const t = useTranslations("AppShowcase");
  const reduceMotion = useReducedMotion();

  return (
    <section id="everyday" aria-labelledby="everyday-title" className="relative z-20 mx-auto w-full max-w-7xl px-6 py-24">
      <ScrollReveal className="relative z-20 mb-12 flex flex-col items-start text-left">
        <span className="mb-4 inline-flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.1em] text-site-muted">
          <AccentRule />{t("badge")}
        </span>
        <h2 id="everyday-title" className="max-w-2xl text-4xl font-black tracking-tight text-site-text md:text-5xl">{t("title")}</h2>
      </ScrollReveal>

      <motion.div
        variants={staggerContainer}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="relative z-20 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        {cards.map(({ id, Icon, tone, color }) => (
          <BentoCard
            key={id}
            className="min-w-0"
            contentClassName="min-w-0"
            colorPrimary={`rgba(${color}, 0.12)`}
            colorSecondary={`rgba(${color}, 0.05)`}
            spotlightColor={`rgba(${color}, 0.15)`}
          >
            <div className="mb-4 flex items-center gap-4" style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}>
              <ProximityBlock
                color={`rgba(${color}, 0.8)`}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-site-border bg-site-surface/90 ${tone} shadow-[0_8px_18px_-10px_var(--site-surface-shadow)] backdrop-blur-xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/card:-translate-y-1 motion-safe:group-hover/card:scale-110`}
              >
                <Icon size={26} weight="duotone" aria-hidden="true" />
              </ProximityBlock>
              <h3 className="min-w-0 text-xl font-bold leading-snug tracking-tight text-site-text">{t(`items.${id}.title`)}</h3>
            </div>
            <p className="text-base leading-7 text-site-muted">{t(`items.${id}.description`)}</p>
            <div className="mt-auto pt-5">
              <FeaturePreview id={id} accentColor={`rgb(${color})`} />
            </div>
          </BentoCard>
        ))}
      </motion.div>
    </section>
  );
}
