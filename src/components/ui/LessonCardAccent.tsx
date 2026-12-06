"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { LessonCard, LessonData } from "@/components/ui/LessonCard";
import {
  accentLessons,
  type AccentLessonId,
  type AccentLessonText,
} from "@/lib/lesson-catalog";
import { cn } from "@/lib/utils/classNames";
import styles from "./LessonCardAccent.module.css";

type AccentDepth = "foreground" | "background";

interface LessonCardAccentProps {
  lesson: AccentLessonId;
  depth?: AccentDepth;
  className?: string;
  gutterSide?: "left" | "right";
  direction?: "up" | "down";
  travel?: number;
}

const getServerMediaMatch = () => false;

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    [query],
  );
  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );
  return useSyncExternalStore(subscribe, getSnapshot, getServerMediaMatch);
}

export function LessonCardAccent(props: LessonCardAccentProps) {
  const query = props.gutterSide ? "(min-width: 1920px)" : "(min-width: 1024px)";
  const matches = useMediaQuery(query);
  if (!matches) return null;
  return <LessonCardAccentMounted {...props} />;
}

function LessonCardAccentMounted({
  lesson: lessonId,
  depth = "foreground",
  className,
  gutterSide,
  direction = "up",
  travel = 48,
}: LessonCardAccentProps) {
  const t = useTranslations("DecorativeCards");
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(rootRef, { margin: "100px" });
  const [documentVisible, setDocumentVisible] = useState(true);
  const isBackground = depth === "background";
  const motionSign = direction === "up" ? -1 : 1;
  const text = (t.raw("accents") as Record<AccentLessonId, AccentLessonText>)[
    lessonId
  ];
  const visual = accentLessons[lessonId];

  useEffect(() => {
    const syncVisibility = () => setDocumentVisible(!document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start end", "end start"],
  });
  const rawParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [-motionSign * travel, motionSign * travel],
  );
  const rawParallaxX = useTransform(scrollYProgress, [0, 1], [-motionSign * 6, motionSign * 6]);
  const parallaxY = useSpring(rawParallaxY, {
    stiffness: 92,
    damping: 24,
    mass: 0.65,
  });
  const parallaxX = useSpring(rawParallaxX, {
    stiffness: 78,
    damping: 26,
    mass: 0.7,
  });
  const [timeStart, timeEnd] = visual.time;

  const lesson: LessonData = {
    id: `accent-${lessonId}`,
    subjectName: text.subject,
    icon: visual.icon,
    gradientColors: [...visual.gradientColors],
    displayType: text.type,
    displayRoom: text.room,
    teacherName: text.teacher,
    timeStart,
    timeEnd,
  };

  const targetOpacity = isBackground ? 0.24 : 0.78;

  return (
    <motion.div
      ref={rootRef}
      initial={
        reduceMotion
          ? { opacity: targetOpacity, scale: 1 }
          : { opacity: 0, scale: 0.96 }
      }
      whileInView={{ opacity: targetOpacity, scale: 1 }}
      viewport={{ once: true, margin: "120px" }}
      transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
      data-lesson-accent={lessonId}
      data-gutter-side={gutterSide}
      data-drift-direction={direction}
      className={cn(
        styles.card,
        "absolute w-64 transform-gpu",
        isBackground
          ? "z-0 scale-110 blur-[3px] saturate-75"
          : "z-10 drop-shadow-[0_24px_30px_rgba(15,23,42,.18)]",
        className,
      )}
    >
      <motion.div
        style={{ x: reduceMotion ? 0 : parallaxX, y: reduceMotion ? 0 : parallaxY }}
      >
        <div
          className={styles.float}
          style={{
            "--accent-float": `${motionSign * (isBackground ? 10 : 8)}px`,
            "--accent-rotation": `${motionSign * 4 * (isBackground ? 1.4 : 1)}deg`,
            animationPlayState: inView && documentVisible && !reduceMotion ? "running" : "paused",
          } as CSSProperties}
        >
          <LessonCard
            lesson={lesson}
            showIcons={!isBackground}
            enable3D={!isBackground}
            className={cn("mb-0", !isBackground && styles.hoverable)}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
