"use client";

import {
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  CursorClick,
  Palette,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { PixelDisplay } from "@/components/ui/PixelDisplay";
import { LessonCardAccent } from "@/components/ui/LessonCardAccent";
import { AccentRule } from "@/components/ui/AccentRule";
import { LessonEditorDemo } from "./LessonEditorDemo";
import { AppearanceDemo } from "./AppearanceDemo";
import { TasksDemo } from "./TasksDemo";
import { ScheduleSettingsDemo } from "./ScheduleSettingsDemo";
import { type DemoRenderProps } from "./DemoPrimitives";
import { APP_URL } from "@/lib/site";
import styles from "./features.module.css";

function TasksFeature({ render }: DemoRenderProps) {
  return render({ editor: <TasksDemo /> });
}

function ScheduleFeature({ render }: DemoRenderProps) {
  return render({ editor: <ScheduleSettingsDemo /> });
}

function FeatureStage({ editor, index }: { editor: ReactNode; index: number }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      className={styles.stage}
    >
      <div className={styles.pixelBackdrop} aria-hidden="true">
        <PixelDisplay
          variant="feature"
          tornEdge={index % 2 === 0 ? "left" : "right"}
          anchorRef={anchorRef}
        />
      </div>
      <motion.div
        ref={anchorRef}
        className={styles.demoReveal}
        variants={{
          hidden: {
            opacity: 1,
            y: 70,
            scale: 0.94,
            rotate: index % 2 === 0 ? 2 : -2,
            filter: "none",
          },
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: 0,
            filter: "blur(0px)",
            transition: reduceMotion
              ? { duration: 0 }
              : { type: "spring", duration: 1, bounce: 0.14 },
          },
        }}
      >
        {editor}
      </motion.div>
    </motion.div>
  );
}

const features = [
  {
    id: "lesson",
    Icon: BookOpen,
    Demo: LessonEditorDemo,
    accents: [
      { seed: 101, depth: "foreground", placement: "lessonOrbit", side: "left", direction: "up" },
      { seed: 102, depth: "background", placement: "lessonEcho", side: "right", direction: "down" },
    ],
  },
  {
    id: "tasks",
    Icon: CheckSquare,
    Demo: TasksFeature,
    accents: [
      { seed: 105, depth: "background", placement: "tasksEcho", side: "left", direction: "down" },
      { seed: 106, depth: "foreground", placement: "tasksOrbit", side: "right", direction: "up" },
      { seed: 107, depth: "background", placement: "tasksSatellite", side: "right", direction: "down" },
    ],
  },
  {
    id: "schedule",
    Icon: SlidersHorizontal,
    Demo: ScheduleFeature,
    accents: [
      { seed: 108, depth: "foreground", placement: "scheduleOrbit", side: "left", direction: "down" },
      { seed: 109, depth: "background", placement: "scheduleEcho", side: "right", direction: "up" },
    ],
  },
  {
    id: "appearance",
    Icon: Palette,
    Demo: AppearanceDemo,
    accents: [
      { seed: 103, depth: "foreground", placement: "appearanceOrbit", side: "left", direction: "up" },
    ],
  },
] as const;

export function FeatureShowcase() {
  const t = useTranslations("Features");
  const reduceMotion = useReducedMotion();
  const reveal: Variants = {
    hidden: { opacity: 1, y: 20, filter: "none" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.65,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };
  const sequence: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.09 },
    },
  };
  const entrance = {
    initial: reduceMotion ? (false as const) : "hidden",
    whileInView: "visible",
    viewport: { once: true, amount: 0.18 },
  };

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className={styles.section}
    >
      <motion.div {...entrance} variants={sequence} className={styles.intro}>
        <motion.span variants={reveal} className={styles.eyebrow}>
          <AccentRule />
          {t("badge")}
        </motion.span>
        <motion.h2 variants={reveal} id="features-title">
          {t("title")}
        </motion.h2>
        <motion.p variants={reveal}>{t("description")}</motion.p>
        <ol className={styles.startSteps} aria-label={t("startLabel")}>
          {(["create", "organize", "use"] as const).map((step, index) => (
            <li key={step}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                <p>{t(`start.${step}.title`)}</p>
                <p>{t(`start.${step}.description`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <details className="mx-auto mt-6 max-w-md rounded-2xl border border-site-border bg-site-surface text-left">
          <summary className="min-h-12 cursor-pointer px-5 py-3 font-bold text-brand-strong">{t("jump")}</summary>
          <nav aria-label={t("jump")} className="grid gap-1 px-2 pb-2">
            {features.map(({ id, Icon }) => (
              <a key={id} href={`#feature-${id}`} className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-site-surface-muted">
                <Icon size={20} aria-hidden="true" />{t(`${id}.label`)}
              </a>
            ))}
          </nav>
        </details>
      </motion.div>

      {features.map(({ id, Icon, Demo, accents }, index) => (
        <article
          key={id}
          id={`feature-${id}`}
          tabIndex={-1}
          aria-labelledby={`feature-${id}-title`}
          data-live-preview={id === "lesson" || id === "appearance" || undefined}
          className={styles.feature}
        >
          <div className={styles.lessonAccents} aria-hidden="true">
            {accents.map(({ seed, depth, placement, side, direction }) => (
              <LessonCardAccent
                key={seed}
                seed={seed}
                depth={depth}
                direction={direction}
                gutterSide={side}
                className={`${styles.accentCard} ${styles[placement]}`}
              />
            ))}
          </div>
          <Demo
            render={({ editor, preview }) => (
              <>
                <motion.div
                  {...entrance}
                  variants={sequence}
                  className={styles.copy}
                >
                  <motion.span variants={reveal} className={styles.featureNumber}>
                    <span>0{index + 1}</span>
                    <Icon size={20} />
                    {t(`${id}.label`)}
                  </motion.span>
                  <motion.h3 variants={reveal} id={`feature-${id}-title`}>
                    {t(`${id}.title`)}
                  </motion.h3>
                  <motion.p variants={reveal}>{t(`${id}.description`)}</motion.p>
                  <motion.div variants={reveal} className={styles.tryHint}>
                    <CursorClick size={20} />
                    {t(`${id}.hint`)}
                  </motion.div>
                </motion.div>
                <div className={styles.interactiveViews}>
                  <div className={styles.interactivePanel}>
                    {preview && (
                      <motion.div
                        {...entrance}
                        variants={reveal}
                        className={styles.livePreview}
                        role="group"
                        aria-label={t("ui.cardPreview")}
                      >
                        <div className={styles.livePreviewCard}>{preview}</div>
                      </motion.div>
                    )}
                    <FeatureStage editor={editor} index={index} />
                  </div>
                </div>
              </>
            )}
          />
        </article>
      ))}

      <a
        className={styles.openApp}
        href={APP_URL}
      >
        {t("openApp")}
        <ArrowUpRight size={20} />
      </a>
    </section>
  );
}
