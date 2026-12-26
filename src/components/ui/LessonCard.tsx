"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Atom,
  BezierCurve,
  BookOpen,
  Brain,
  Calculator,
  ChartLineUp,
  Circuitry,
  Clock,
  CodeBlock,
  Flask,
  Hourglass,
  MapPin,
  Microscope,
  MusicNotes,
  Palette,
  Translate,
  User,
  type Icon,
} from "@phosphor-icons/react";
import { type ReactNode, type PointerEvent } from "react";
import { SubjectPattern } from "./SubjectPattern";
import { cn } from "@/lib/utils/classNames";
import { getReadableCardStyle } from "@/lib/card-contrast";

export interface LessonData {
  id: string;
  subjectName: string;
  subjectIndex?: number;
  appearanceSeed?: number;
  subjectColor?: string;
  gradientColors?: string[];
  gradientAngle?: number;
  textColor?: string;
  picture?: string;
  pattern?: { layer: ReactNode; ink: string };
  icon?: Icon;
  timeStart: string;
  timeEnd: string;
  displayType?: string;
  displayRoom?: string;
  displayBuilding?: string;
  teacherName?: string;
  isActive?: boolean;
  isPast?: boolean;
  progress?: number;
  timeLeft?: string;
  activeTextColor?: string;
}

export interface LessonCardProps {
  lesson: LessonData;
  onClick?: (card: HTMLDivElement) => void;
  className?: string;
  showIcons?: boolean;
  enable3D?: boolean;
}

interface SubjectTheme {
  icons: readonly Icon[];
  hues: readonly [number, number];
  saturation: readonly [number, number];
  lightness: readonly [number, number];
}

// The order matches DecorativeCards.subjects in every locale. Keeping the
// visual identity here makes every LessonCard render a subject consistently.
const subjectThemes: readonly SubjectTheme[] = [
  { icons: [Calculator], hues: [344, 8], saturation: [72, 82], lightness: [38, 57] },
  { icons: [CodeBlock, Circuitry], hues: [221, 190], saturation: [68, 76], lightness: [38, 53] },
  { icons: [Palette, BezierCurve], hues: [274, 327], saturation: [62, 72], lightness: [41, 58] },
  { icons: [Atom], hues: [356, 29], saturation: [74, 86], lightness: [41, 57] },
  { icons: [Flask], hues: [169, 143], saturation: [62, 69], lightness: [32, 49] },
  { icons: [BookOpen], hues: [215, 42], saturation: [17, 62], lightness: [31, 53] },
  { icons: [Translate, BookOpen], hues: [228, 198], saturation: [68, 76], lightness: [42, 56] },
  { icons: [ChartLineUp, Calculator], hues: [191, 160], saturation: [59, 67], lightness: [33, 47] },
  { icons: [BezierCurve], hues: [12, 36], saturation: [58, 70], lightness: [40, 57] },
  { icons: [MusicNotes], hues: [251, 294], saturation: [59, 67], lightness: [42, 57] },
  { icons: [Microscope], hues: [91, 128], saturation: [54, 63], lightness: [34, 46] },
  { icons: [Brain, Circuitry], hues: [232, 268], saturation: [66, 62], lightness: [42, 57] },
];

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

export function resolveLessonAppearance(lesson: Pick<LessonData, "id" | "subjectIndex" | "appearanceSeed">) {
  const subjectIndex = positiveModulo(lesson.subjectIndex ?? 0, subjectThemes.length);
  const theme = subjectThemes[subjectIndex];
  const seed = Math.abs(lesson.appearanceSeed ?? lesson.id.length);
  const hueShift = positiveModulo(seed * 5, 7) - 3;
  const lightShift = (positiveModulo(seed * 7, 9) - 4) / 2;

  return {
    icon: theme.icons[positiveModulo(seed, theme.icons.length)],
    gradientColors: [
      `hsl(${theme.hues[0] + hueShift} ${theme.saturation[0]}% ${theme.lightness[0] + lightShift}%)`,
      `hsl(${theme.hues[1] + hueShift} ${theme.saturation[1]}% ${theme.lightness[1] + lightShift}%)`,
    ],
  };
}

interface ElasticLayerOptions {
  intensity: number;
  z: number;
  stiffness: number;
  damping: number;
  mass: number;
}

function useElasticFollower(
  sourceX: MotionValue<number>,
  sourceY: MotionValue<number>,
  options: ElasticLayerOptions,
) {
  const targetX = useTransform(sourceX, (value) => value * options.intensity);
  const targetY = useTransform(sourceY, (value) => value * options.intensity);
  const x = useSpring(targetX, options);
  const y = useSpring(targetY, options);
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, ${options.z}px)`;

  return { x, y, transform };
}

// Only the tilted decorations need springs for the icon and five text layers.
function useCardDepth() {
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 190, damping: 32 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 190, damping: 32 });
  const rotateX = useTransform(smoothTiltY, [-0.5, 0.5], ["4deg", "-4deg"]);
  const rotateY = useTransform(smoothTiltX, [-0.5, 0.5], ["-4deg", "4deg"]);
  const iconParallaxX = useTransform(smoothTiltX, [-0.5, 0.5], [-2.5, 2.5]);
  const iconParallaxY = useTransform(smoothTiltY, [-0.5, 0.5], [-2, 2]);
  const iconLayerTransform = useMotionTemplate`translate3d(${iconParallaxX}px, ${iconParallaxY}px, 12px) scale(0.995)`;
  const cursorLayerX = useTransform(tiltX, [-0.5, 0.5], [-6, 6]);
  const cursorLayerY = useTransform(tiltY, [-0.5, 0.5], [-4, 4]);
  const titleLayer = useElasticFollower(cursorLayerX, cursorLayerY, {
    intensity: 1, z: 8, stiffness: 180, damping: 26, mass: 0.65,
  });
  const typeLayer = useElasticFollower(titleLayer.x, titleLayer.y, {
    intensity: 0.72, z: 6, stiffness: 165, damping: 25, mass: 0.7,
  });
  const timeLayer = useElasticFollower(typeLayer.x, typeLayer.y, {
    intensity: 0.68, z: 4, stiffness: 150, damping: 24, mass: 0.76,
  });
  const teacherLayer = useElasticFollower(titleLayer.x, titleLayer.y, {
    intensity: 0.74, z: 6, stiffness: 145, damping: 23, mass: 0.85,
  });
  const roomLayer = useElasticFollower(teacherLayer.x, teacherLayer.y, {
    intensity: 0.68, z: 4, stiffness: 130, damping: 22, mass: 0.95,
  });
  return { tiltX, tiltY, rotateX, rotateY, iconLayerTransform, titleLayer, typeLayer, timeLayer, teacherLayer, roomLayer };
}

function TiltedLessonCard(props: LessonCardProps) {
  const depth = useCardDepth();
  return <CardContent {...props} depth={depth} />;
}

export function LessonCard(props: LessonCardProps) {
  return props.enable3D ? <TiltedLessonCard {...props} /> : <CardContent {...props} />;
}

function CardContent({
  lesson,
  onClick,
  className,
  showIcons = true,
  depth,
}: LessonCardProps & { depth?: ReturnType<typeof useCardDepth> }) {
  const enable3D = !!depth;
  const appearance = resolveLessonAppearance(lesson);
  const Icon = showIcons && !lesson.picture && !lesson.pattern ? lesson.icon ?? appearance.icon : undefined;
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(210px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,.22), transparent 74%)`;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const localX = event.clientX - bounds.left;
    const localY = event.clientY - bounds.top;
    mouseX.set(localX);
    mouseY.set(localY);

    if (depth && !reduceMotion && event.pointerType === "mouse") {
      depth.tiltX.set(Math.max(-0.5, Math.min(0.5, localX / bounds.width - 0.5)));
      depth.tiltY.set(Math.max(-0.5, Math.min(0.5, localY / bounds.height - 0.5)));
    }
  };

  const handlePointerLeave = () => {
    depth?.tiltX.set(0);
    depth?.tiltY.set(0);
  };

  const gradientColors = lesson.gradientColors ?? appearance.gradientColors;
  const colors = gradientColors.length >= 2 ? gradientColors : [lesson.subjectColor || appearance.gradientColors[0]];
  const readable = getReadableCardStyle(lesson.pattern ? [...colors, lesson.pattern.ink] : colors);
  const contentColor = lesson.picture ? "#ffffff" : lesson.textColor ?? readable.textColor;
  const scrimOpacity = lesson.textColor || lesson.picture ? 0 : readable.scrimOpacity;
  const darkContent = contentColor === "#111827";
  const mutedContentColor = darkContent ? "#111827" : "#ffffff";
  // The app's own chip tones keep text readable over a drawing.
  const chipBackground = lesson.pattern && !darkContent ? "rgba(0,0,0,.32)" : lesson.picture ? "rgba(0,0,0,.55)" : darkContent ? "rgba(255,255,255,.3)" : undefined;
  const subtleChipBackground = lesson.picture ? "rgba(0,0,0,.46)" : chipBackground;
  const backgroundStyle =
    gradientColors.length >= 2
      ? {
          backgroundImage: `linear-gradient(${lesson.gradientAngle ?? 125}deg, ${gradientColors[0]}, ${gradientColors[1]})`,
        }
      : {
          backgroundColor: lesson.subjectColor || "var(--color-indigo-500)",
        };

  return (
    <motion.div
      initial="rest"
      whileHover={reduceMotion ? undefined : "hover"}
      onPointerMove={handlePointerMove}
      onPointerLeave={depth && handlePointerLeave}
      onPointerCancel={depth && handlePointerLeave}
      onClick={onClick ? event => onClick(event.currentTarget) : undefined}
      onKeyDown={onClick ? event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(event.currentTarget); } } : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? lesson.subjectName : undefined}
      data-class-state={lesson.isActive ? "active" : lesson.isPast ? "past" : undefined}
      data-3d={enable3D ? "on" : "off"}
      style={enable3D ? { perspective: "900px" } : undefined}
      className={cn(
        "relative w-full min-h-[90px] rounded-[18px] mb-2 text-left outline-none group",
        "focus-visible:ring-4 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
        !onClick && "cursor-default",
        className
      )}
    >
      <motion.div
        variants={{
          rest: { y: 0, scale: 1 },
          hover: enable3D
            ? { y: -1.5, scale: 1.008 }
            : { y: -2, scale: 1.01 },
        }}
        whileTap={onClick && !reduceMotion ? { scale: 0.985 } : undefined}
        style={
          enable3D
            ? {
                rotateX: depth.rotateX,
                rotateY: depth.rotateY,
                transformStyle: "preserve-3d",
                transformOrigin: "center center",
                backfaceVisibility: "hidden",
                willChange: "transform",
              }
            : { transformStyle: "flat" }
        }
        className={cn(
          "relative isolate w-full min-h-[90px] rounded-[18px] transform-gpu overflow-visible",
          "shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-[box-shadow,filter] duration-500 group-hover:shadow-[0_10px_22px_-14px_rgba(15,23,42,0.38)]",
          enable3D &&
            "shadow-[0_10px_22px_-15px_rgba(15,23,42,.55),0_3px_0_-2px_rgba(15,23,42,.18)]",
        )}
      >
      <div
        className="absolute inset-0 rounded-[18px] overflow-hidden z-0"
        style={{
          ...backgroundStyle,
          filter: lesson.isPast ? "saturate(0.38)" : undefined,
          transform: enable3D ? "translateZ(0px)" : undefined,
        }}
      >
        {lesson.pattern?.layer}
        {/* The previous picture stays underneath until the next one covers it. */}
        <AnimatePresence initial={false}>
          {lesson.picture && (
            <motion.div key={lesson.picture} aria-hidden="true" className="absolute inset-0 origin-bottom-right"
              initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { delay: reduceMotion ? 0 : 0.3, duration: 0 } }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
              <Image src={lesson.picture} alt="" fill unoptimized draggable={false} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {scrimOpacity > 0 && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[15] rounded-[18px] bg-black" style={{ opacity: scrimOpacity }} />}

      {Icon && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 z-10 overflow-hidden rounded-[18px] pointer-events-none"
          style={
            enable3D
              ? { transform: depth.iconLayerTransform, transformStyle: "preserve-3d" }
              : { transformStyle: "flat" }
          }
        >
          <SubjectPattern icon={Icon} color={contentColor} className="opacity-20 transition-opacity duration-500 group-hover:opacity-30" />
        </motion.div>
      )}

      <motion.div
        aria-hidden="true"
        className="absolute inset-0 z-10 rounded-[18px] opacity-0 transition-opacity duration-300 pointer-events-none group-hover:opacity-100"
        style={{
          background: lesson.pattern ? undefined : spotlight,
          transform: enable3D ? "translateZ(22px)" : undefined,
        }}
      />
      {enable3D && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[18px] border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,.18)]"
            style={{ transform: "translateZ(20px)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 -z-10 rounded-[18px] bg-zinc-950/25 blur-[1px]"
            style={{ transform: "translate3d(0, 5px, -10px)" }}
          />
        </>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-x-5 -bottom-1 -z-10 h-4 rounded-full bg-black/20 blur-xl opacity-0 transition-opacity duration-500 group-hover:opacity-45"
      />

      {lesson.isActive && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[16] overflow-hidden rounded-[18px]">
          <div className="absolute inset-0 origin-left bg-black/20" style={{ transform: `scaleX(${lesson.progress ?? 0})` }} />
          <div className="absolute inset-x-3 bottom-0.5 h-[3px] overflow-hidden rounded-full bg-black/20">
            <div className="h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${lesson.progress ?? 0})` }} />
          </div>
        </div>
      )}

      <motion.div
        className="relative z-20 flex flex-col justify-between h-full p-3 py-2.5"
        style={
          enable3D
            ? { transform: "translateZ(16px) scale(0.985)", transformStyle: "preserve-3d" }
            : undefined
        }
      >
        <div className="@container/chips flex flex-row justify-between items-center gap-1 mb-0.5">
          <motion.div
            className={cn(
              "flex flex-row items-center px-1.5 py-0.5 rounded-md",
              lesson.isActive ? "bg-white" : "bg-black/35"
            )}
            style={{ transform: depth?.timeLayer.transform, backgroundColor: lesson.isActive ? undefined : chipBackground }}
          >
            {showIcons && <div className={cn("w-3 h-3 flex items-center justify-center mr-1", lesson.isActive && "@max-[235px]/chips:hidden")}>
              {lesson.isActive ? (
                <Hourglass
                  size={11}
                  weight="fill"
                  style={{ color: lesson.activeTextColor || "#111827" }}
                />
              ) : (
                <Clock size={11} color={contentColor} weight="regular" />
              )}
            </div>}
            <span
              className={cn(
                "text-[11px] font-bold tabular-nums",
                lesson.isActive ? "whitespace-nowrap @max-[220px]/chips:tracking-tight" : "text-white"
              )}
              style={{ color: lesson.isActive ? lesson.activeTextColor || "#111827" : contentColor }}
            >
              {lesson.isActive
                ? lesson.timeLeft
                : `${lesson.timeStart} - ${lesson.timeEnd}`}
            </span>
          </motion.div>

          {lesson.displayType && (
            <motion.div
              className="bg-white/15 px-1.5 py-[2px] rounded-md border border-white/30"
              style={{ transform: depth?.typeLayer.transform, backgroundColor: chipBackground }}
            >
              <span className="text-white text-[8px] font-extrabold uppercase tracking-widest @max-[220px]/chips:tracking-normal" style={{ color: contentColor }}>
                {lesson.displayType}
              </span>
            </motion.div>
          )}
        </div>

        <motion.div
          className="my-0.5"
          style={{ transform: depth?.titleLayer.transform }}
        >
          <span className="text-[17px] font-extrabold text-white drop-shadow-sm line-clamp-1" style={{ color: contentColor, filter: darkContent ? "none" : undefined }}>
            {lesson.subjectName}
          </span>
        </motion.div>

        <div className="flex flex-row items-center mt-0.5 gap-2.5">
          <motion.div
            className="flex flex-row items-center bg-black/15 px-[5px] py-0.5 rounded-[5px] max-w-[55%] mr-0"
            style={{ transform: depth?.teacherLayer.transform, backgroundColor: subtleChipBackground }}
          >
              {showIcons && <div className="w-3 h-3 flex items-center justify-center mr-1">
                <User size={11} color={mutedContentColor} weight="fill" />
              </div>}
              <span className="text-white/90 text-[10px] font-semibold line-clamp-1" style={{ color: mutedContentColor }}>
                {lesson.teacherName || "—"}
              </span>
          </motion.div>

          {(lesson.displayRoom || lesson.displayBuilding) && (
            <motion.div
              className="flex flex-row items-center bg-black/15 px-1.5 py-0.5 rounded-md max-w-[55%]"
              style={{ transform: depth?.roomLayer.transform, backgroundColor: subtleChipBackground }}
            >
              {showIcons && <div className="w-3 h-3 flex items-center justify-center mr-1">
                <MapPin size={11} color={mutedContentColor} weight="fill" />
              </div>}
              <span className="text-white/90 text-[10px] font-semibold line-clamp-1" style={{ color: mutedContentColor }}>
                {lesson.displayBuilding ? `${lesson.displayBuilding} ` : ""}
                {lesson.displayRoom}
              </span>
            </motion.div>
          )}
        </div>
      </motion.div>
      </motion.div>
    </motion.div>
  );
}
