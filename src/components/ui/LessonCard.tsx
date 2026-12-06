"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Calculator,
  Circuitry,
  Clock,
  CodeBlock,
  Flask,
  Hourglass,
  MapPin,
  User,
  type Icon,
} from "@phosphor-icons/react";
import { PointerEvent, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/classNames";
import { getReadableCardStyle } from "@/lib/card-contrast";

export interface LessonData {
  id: string;
  subjectName: string;
  slotNumber?: number;
  subjectIndex?: number;
  appearanceSeed?: number;
  subjectColor?: string;
  gradientColors?: string[];
  gradientAngle?: number;
  textColor?: string;
  icon?: Icon;
  timeStart: string;
  timeEnd: string;
  displayType?: string;
  displayRoom?: string;
  displayBuilding?: string;
  teacherName?: string;
  isActive?: boolean;
  timeLeft?: string;
  activeLabel?: string;
  activeTextColor?: string;
}

export interface LessonCardProps {
  lesson: LessonData;
  onClick?: () => void;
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

// Fallback themes for the interactive Features demos, indexed by subjectIndex:
// 0 Higher mathematics, 1 Computer science, 2 Chemistry. Decorative cards pass
// their own icon and gradient from src/lib/lesson-catalog.ts.
const subjectThemes: readonly SubjectTheme[] = [
  { icons: [Calculator], hues: [344, 8], saturation: [72, 82], lightness: [38, 57] },
  { icons: [CodeBlock, Circuitry], hues: [221, 190], saturation: [68, 76], lightness: [38, 53] },
  { icons: [Flask], hues: [169, 143], saturation: [62, 69], lightness: [32, 49] },
];

// Compact 12-cell staggered diagonal grid covering the card surface without 60 empty DOM wrappers.
const PATTERN_CELLS = Array.from({ length: 24 }, (_, index) => ({
  row: Math.floor(index / 8) + 1,
  column: (index % 8) + 1,
})).filter(({ row, column }) => (row + column) % 2 === 0);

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

interface InteractiveLayers {
  iconLayerTransform: MotionValue<string>;
  titleTransform: MotionValue<string>;
  typeTransform: MotionValue<string>;
  timeTransform: MotionValue<string>;
  teacherTransform: MotionValue<string>;
  roomTransform: MotionValue<string>;
  spotlight: MotionValue<string>;
}

interface LessonCardContentProps {
  lesson: LessonData;
  showIcons: boolean;
  enable3D: boolean;
  reduceMotion: boolean;
  layers?: InteractiveLayers;
}

function LessonCardContent({
  lesson,
  showIcons,
  enable3D,
  reduceMotion,
  layers,
}: LessonCardContentProps) {
  const appearance = resolveLessonAppearance(lesson);
  const Icon = showIcons ? lesson.icon ?? appearance.icon : undefined;
  const gradientColors = lesson.gradientColors ?? appearance.gradientColors;
  const readable = getReadableCardStyle(
    gradientColors.length >= 2
      ? gradientColors
      : [lesson.subjectColor || appearance.gradientColors[0]],
  );
  const contentColor = lesson.textColor ?? readable.textColor;
  const scrimOpacity = lesson.textColor ? 0 : readable.scrimOpacity;
  const darkContent = contentColor === "#111827";
  const mutedContentColor = darkContent ? "#111827" : "#ffffff";
  const lightChipBackground = darkContent ? "rgba(255,255,255,.3)" : undefined;
  const activeChipTextColor = lesson.activeTextColor || "#111827";
  const trimmedTeacher = lesson.teacherName?.trim() || "";
  const trimmedBuilding = lesson.displayBuilding?.trim() || "";
  const trimmedRoom = lesson.displayRoom?.trim() || "";
  const locationText = [trimmedBuilding, trimmedRoom].filter(Boolean).join(" ");
  const hasMetadata = Boolean(trimmedTeacher || locationText);
  const backgroundStyle =
    gradientColors.length >= 2
      ? {
          backgroundImage: `linear-gradient(${lesson.gradientAngle ?? 125}deg, ${gradientColors[0]}, ${gradientColors[1]})`,
        }
      : {
          backgroundColor: lesson.subjectColor || "var(--color-indigo-500)",
        };

  return (
    <>
      <div
        className="absolute inset-0 rounded-[18px] overflow-hidden z-0"
        style={{
          ...backgroundStyle,
          transform: enable3D ? "translateZ(0px)" : undefined,
        }}
      />

      {scrimOpacity > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] rounded-[18px] bg-black"
          style={{ opacity: scrimOpacity }}
        />
      )}

      {Icon && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 z-10 overflow-hidden rounded-[18px] pointer-events-none"
          style={
            layers
              ? { transform: layers.iconLayerTransform, transformStyle: "preserve-3d" }
              : { transformStyle: "flat" }
          }
        >
          <div
            className="absolute -inset-4 grid opacity-20 transition-opacity duration-500 group-hover:opacity-30"
            style={{
              gridTemplateColumns: "repeat(8, 56px)",
              gridAutoRows: "48px",
            }}
          >
            {PATTERN_CELLS.map(({ row, column }) => (
              <span
                key={`${row}-${column}`}
                className="flex h-[48px] w-[56px] items-center justify-center"
                style={{ gridRow: row, gridColumn: column }}
              >
                <Icon
                  size={18}
                  color={contentColor}
                  weight="regular"
                  className="-rotate-12"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {layers && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 z-10 rounded-[18px] opacity-0 transition-opacity duration-300 pointer-events-none group-hover:opacity-100"
          style={{
            background: layers.spotlight,
            transform: "translateZ(22px)",
          }}
        />
      )}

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
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? { opacity: 0.85 } : { opacity: [0.4, 1, 0.4] }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }
          className={cn(
            "absolute inset-0 rounded-[18px] border-2 z-30 pointer-events-none",
            darkContent
              ? "border-zinc-900/80 shadow-[inset_0_0_14px_rgba(0,0,0,0.28)]"
              : "border-white/95 shadow-[inset_0_0_16px_rgba(255,255,255,0.45),0_0_0_1px_rgba(0,0,0,0.16)]",
          )}
          style={{ transform: enable3D ? "translateZ(22px)" : undefined }}
        />
      )}

      <div
        className="relative z-20 flex flex-col justify-between h-full p-3 py-2.5"
        style={
          enable3D
            ? { transform: "translateZ(16px) scale(0.985)", transformStyle: "preserve-3d" }
            : undefined
        }
      >
        <div className="flex flex-row justify-between items-center gap-1.5 mb-0.5">
          <div className="flex flex-row items-center gap-1.5 min-w-0">
            {lesson.slotNumber != null && (
              <motion.div
                className={cn(
                  "flex h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-md px-1 text-[10px] font-extrabold tabular-nums",
                  lesson.isActive ? "bg-white shadow-sm" : "bg-black/35",
                )}
                style={{
                  transform: layers ? layers.timeTransform : undefined,
                  backgroundColor: lesson.isActive ? undefined : lightChipBackground,
                  color: lesson.isActive ? activeChipTextColor : contentColor,
                }}
              >
                {lesson.slotNumber}
              </motion.div>
            )}

            <motion.div
              className={cn(
                "flex flex-row items-center px-1.5 py-0.5 rounded-md",
                lesson.isActive ? "bg-white shadow-sm" : "bg-black/35",
              )}
              style={{
                transform: layers ? layers.timeTransform : undefined,
                backgroundColor: lesson.isActive ? undefined : lightChipBackground,
              }}
            >
              {showIcons && (
                <div className="w-3 h-3 flex items-center justify-center mr-1">
                  {lesson.isActive ? (
                    <Hourglass
                      size={11}
                      weight="fill"
                      aria-hidden="true"
                      style={{ color: activeChipTextColor }}
                    />
                  ) : (
                    <Clock size={11} color={contentColor} weight="regular" aria-hidden="true" />
                  )}
                </div>
              )}
              <span
                className={cn(
                  "text-[11px] font-bold tabular-nums",
                  lesson.isActive ? "" : "text-white",
                )}
                style={{ color: lesson.isActive ? activeChipTextColor : contentColor }}
              >
                {lesson.isActive
                  ? `${lesson.activeLabel || "Left"} ${lesson.timeLeft}`
                  : `${lesson.timeStart} – ${lesson.timeEnd}`}
              </span>
            </motion.div>
          </div>

          {lesson.displayType && (
            <motion.div
              className="shrink-0 bg-white/15 px-1.5 py-[2px] rounded-md border border-white/30"
              style={{
                transform: layers ? layers.typeTransform : undefined,
                backgroundColor: lightChipBackground,
              }}
            >
              <span
                className="text-white text-[8px] font-extrabold uppercase tracking-widest"
                style={{ color: contentColor }}
              >
                {lesson.displayType}
              </span>
            </motion.div>
          )}
        </div>

        <motion.div
          className="my-0.5"
          style={{ transform: layers ? layers.titleTransform : undefined }}
        >
          <span
            className="text-[17px] font-extrabold text-white drop-shadow-sm line-clamp-1"
            style={{ color: contentColor, filter: darkContent ? "none" : undefined }}
          >
            {lesson.subjectName}
          </span>
        </motion.div>

        {hasMetadata && (
          <div className="flex flex-row items-center mt-0.5 gap-2.5">
            {trimmedTeacher && (
              <motion.div
                className="flex flex-row items-center bg-black/15 px-[5px] py-0.5 rounded-[5px] max-w-[55%] mr-0"
                style={{
                  transform: layers ? layers.teacherTransform : undefined,
                  backgroundColor: lightChipBackground,
                }}
              >
                {showIcons && (
                  <div className="w-3 h-3 flex items-center justify-center mr-1">
                    <User size={11} color={mutedContentColor} weight="fill" aria-hidden="true" />
                  </div>
                )}
                <span
                  className="text-white/90 text-[10px] font-semibold line-clamp-1"
                  style={{ color: mutedContentColor }}
                >
                  {trimmedTeacher}
                </span>
              </motion.div>
            )}

            {locationText && (
              <motion.div
                className="flex flex-row items-center bg-black/15 px-1.5 py-0.5 rounded-md max-w-[55%]"
                style={{
                  transform: layers ? layers.roomTransform : undefined,
                  backgroundColor: lightChipBackground,
                }}
              >
                {showIcons && (
                  <div className="w-3 h-3 flex items-center justify-center mr-1">
                    <MapPin size={11} color={mutedContentColor} weight="fill" aria-hidden="true" />
                  </div>
                )}
                <span
                  className="text-white/90 text-[10px] font-semibold line-clamp-1"
                  style={{ color: mutedContentColor }}
                >
                  {locationText}
                </span>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function InteractiveLessonCard3D({
  lesson,
  onClick,
  className,
  showIcons = true,
}: Omit<LessonCardProps, "enable3D">) {
  const boundsRef = useRef<DOMRect | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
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
  const spotlight = useMotionTemplate`radial-gradient(210px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,.22), transparent 74%)`;

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    boundsRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = boundsRef.current ?? event.currentTarget.getBoundingClientRect();
    boundsRef.current = bounds;
    const localX = event.clientX - bounds.left;
    const localY = event.clientY - bounds.top;
    mouseX.set(localX);
    mouseY.set(localY);

    if (event.pointerType === "mouse" && bounds.width > 0 && bounds.height > 0) {
      tiltX.set(Math.max(-0.5, Math.min(0.5, localX / bounds.width - 0.5)));
      tiltY.set(Math.max(-0.5, Math.min(0.5, localY / bounds.height - 0.5)));
    }
  };

  const handlePointerLeave = () => {
    boundsRef.current = null;
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? lesson.subjectName : undefined}
      data-3d="on"
      style={{ perspective: "900px" }}
      className={cn(
        "relative w-full min-h-[90px] rounded-[18px] mb-2 text-left outline-none group",
        "focus-visible:ring-4 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
        !onClick && "cursor-default",
        className,
      )}
    >
      <motion.div
        variants={{
          rest: { y: 0, scale: 1 },
          hover: { y: -1.5, scale: 1.008 },
        }}
        whileTap={onClick ? { scale: 0.985 } : undefined}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          transformOrigin: "center center",
          backfaceVisibility: "hidden",
          willChange: "transform",
        }}
        className={cn(
          "relative isolate w-full min-h-[90px] rounded-[18px] transform-gpu overflow-visible",
          "shadow-[0_10px_22px_-15px_rgba(15,23,42,.55),0_3px_0_-2px_rgba(15,23,42,.18)] transition-[box-shadow,filter] duration-500 group-hover:shadow-[0_10px_22px_-14px_rgba(15,23,42,0.38)]",
        )}
      >
        <LessonCardContent
          lesson={lesson}
          showIcons={showIcons}
          enable3D
          reduceMotion={false}
          layers={{
            iconLayerTransform,
            titleTransform: titleLayer.transform,
            typeTransform: typeLayer.transform,
            timeTransform: timeLayer.transform,
            teacherTransform: teacherLayer.transform,
            roomTransform: roomLayer.transform,
            spotlight,
          }}
        />
      </motion.div>
    </motion.div>
  );
}

function StaticLessonCard({
  lesson,
  onClick,
  className,
  showIcons = true,
  enable3D = false,
  reduceMotion,
}: LessonCardProps & { reduceMotion: boolean }) {
  return (
    <motion.div
      initial="rest"
      whileHover={reduceMotion ? undefined : "hover"}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? lesson.subjectName : undefined}
      data-3d={enable3D ? "on" : "off"}
      className={cn(
        "relative w-full min-h-[90px] rounded-[18px] mb-2 text-left outline-none group",
        "focus-visible:ring-4 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
        !onClick && "cursor-default",
        className,
      )}
    >
      <motion.div
        variants={{
          rest: { y: 0, scale: 1 },
          hover: { y: -2, scale: 1.01 },
        }}
        whileTap={onClick && !reduceMotion ? { scale: 0.985 } : undefined}
        style={{ transformStyle: "flat" }}
        className={cn(
          "relative isolate w-full min-h-[90px] rounded-[18px] transform-gpu overflow-visible",
          "shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-[box-shadow,filter] duration-500 group-hover:shadow-[0_10px_22px_-14px_rgba(15,23,42,0.38)]",
        )}
      >
        <LessonCardContent
          lesson={lesson}
          showIcons={showIcons}
          enable3D={false}
          reduceMotion={reduceMotion}
        />
      </motion.div>
    </motion.div>
  );
}

const emptySubscribe = () => () => {};

export function LessonCard({
  lesson,
  onClick,
  className,
  showIcons = true,
  enable3D = false,
}: LessonCardProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const reduceMotion = Boolean(useReducedMotion());

  if (mounted && enable3D && !reduceMotion) {
    return (
      <InteractiveLessonCard3D
        lesson={lesson}
        onClick={onClick}
        className={className}
        showIcons={showIcons}
      />
    );
  }

  return (
    <StaticLessonCard
      lesson={lesson}
      onClick={onClick}
      className={className}
      showIcons={showIcons}
      enable3D={enable3D}
      reduceMotion={mounted ? reduceMotion : false}
    />
  );
}
