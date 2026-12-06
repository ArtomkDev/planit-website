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
import { useRef, useState, type ReactNode } from "react";
import { PixelDisplay } from "@/components/ui/PixelDisplay";
import { LessonCardAccent } from "@/components/ui/LessonCardAccent";
import { AccentRule } from "@/components/ui/AccentRule";
import { LessonEditorDemo } from "./LessonEditorDemo";
import { AppearanceDemo, type AppearanceStyle } from "./AppearanceDemo";
import { TasksDemo } from "./TasksDemo";
import { ScheduleSettingsDemo, type FirstSlot } from "./ScheduleSettingsDemo";
import type { DemoRenderProps } from "./DemoPrimitives";
import { APP_URL } from "@/lib/site";
import styles from "./features.module.css";

function FeatureStage({ editor, index }: { editor: ReactNode; index: number }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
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
          },
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: 0,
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
    accents: [
      { lesson: "cellBiology", depth: "foreground", placement: "lessonOrbit", side: "left", direction: "up" },
      { lesson: "contractLaw", depth: "background", placement: "lessonEcho", side: "right", direction: "down" },
    ],
  },
  {
    id: "tasks",
    Icon: CheckSquare,
    accents: [
      { lesson: "literature", depth: "background", placement: "tasksEcho", side: "left", direction: "down" },
      { lesson: "microeconomics", depth: "foreground", placement: "tasksOrbit", side: "right", direction: "up" },
      { lesson: "musicTheory", depth: "background", placement: "tasksSatellite", side: "right", direction: "down" },
    ],
  },
  {
    id: "schedule",
    Icon: SlidersHorizontal,
    accents: [
      { lesson: "engineeringDrawing", depth: "foreground", placement: "scheduleOrbit", side: "left", direction: "down" },
      { lesson: "anatomy", depth: "background", placement: "scheduleEcho", side: "right", direction: "up" },
    ],
  },
  {
    id: "appearance",
    Icon: Palette,
    accents: [
      { lesson: "graphicDesign", depth: "foreground", placement: "appearanceOrbit", side: "left", direction: "up" },
    ],
  },
] as const;

export function FeatureShowcase() {
  const t = useTranslations("Features");
  const reduceMotion = useReducedMotion();
  const [appearanceStyle, setAppearanceStyle] = useState<AppearanceStyle | null>(null);
  const [firstSlot, setFirstSlot] = useState<FirstSlot | null>(null);
  const renderDemo = {
    lesson: (render: DemoRenderProps["render"]) => (
      <LessonEditorDemo
        render={render}
        appearanceStyle={appearanceStyle}
        firstSlot={firstSlot}
        onResetSync={() => {
          setAppearanceStyle(null);
          setFirstSlot(null);
        }}
      />
    ),
    tasks: (render: DemoRenderProps["render"]) => render({ editor: <TasksDemo /> }),
    schedule: (render: DemoRenderProps["render"]) => render({
      editor: <ScheduleSettingsDemo onFirstSlotChange={setFirstSlot} />,
    }),
    appearance: (render: DemoRenderProps["render"]) => (
      <AppearanceDemo render={render} onStyleChange={setAppearanceStyle} />
    ),
  };
  const reveal: Variants = {
    hidden: { opacity: 1, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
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
      </motion.div>

      {features.map(({ id, Icon, accents }, index) => (
        <article
          key={id}
          id={`feature-${id}`}
          aria-labelledby={`feature-${id}-title`}
          data-live-preview={id === "lesson" || id === "appearance" || undefined}
          className={styles.feature}
        >
          <div className={styles.lessonAccents} aria-hidden="true">
            {accents.map(({ lesson, depth, placement, side, direction }) => (
              <LessonCardAccent
                key={lesson}
                lesson={lesson}
                depth={depth}
                direction={direction}
                gutterSide={side}
                className={`${styles.accentCard} ${styles[placement]}`}
              />
            ))}
          </div>
          {renderDemo[id](({ editor, preview }) => (
            <>
              <div className={styles.featureAside}>
                <motion.div
                  {...entrance}
                  variants={sequence}
                  className={styles.copy}
                >
                  <motion.span variants={reveal} className={styles.featureNumber}>
                    <span aria-hidden="true">0{index + 1}</span>
                    <Icon size={20} aria-hidden="true" />
                    {t(`${id}.label`)}
                  </motion.span>
                  <motion.h3 variants={reveal} id={`feature-${id}-title`}>
                    {t(`${id}.title`)}
                  </motion.h3>
                  <motion.p variants={reveal}>{t(`${id}.description`)}</motion.p>
                  <motion.div variants={reveal} className={styles.tryHint}>
                    <CursorClick size={20} aria-hidden="true" />
                    {t(`${id}.hint`)}
                  </motion.div>
                </motion.div>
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
              </div>
              <FeatureStage editor={editor} index={index} />
            </>
          ))}
        </article>
      ))}

      <a
        className={styles.openApp}
        href={APP_URL}
      >
        {t("openApp")}
        <ArrowUpRight size={20} aria-hidden="true" />
      </a>
    </section>
  );
}
