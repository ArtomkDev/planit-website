"use client";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Timer, Coffee } from "@phosphor-icons/react";
import { minutesOfDay } from "@/lib/demo-schedule";
import { useLocalClock } from "./useScheduleDay";
import { cn } from "@/lib/utils/classNames";

// Only an active break needs second precision.
export function BreakCountdown({ endMinute }: { endMinute: number }) {
  const now = useLocalClock(1000);
  if (!now) return null;
  const seconds = Math.max(0, (endMinute - minutesOfDay(now)) * 60 - now.getSeconds());
  return <span className="tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>;
}

export interface BreakCardProps {
  isVisible: boolean;
  isBreakNow: boolean;
  endMinute: number;
  subjectColor?: string;
  gradientColors?: string[];
  className?: string;
  label: string;
  durationLabel: string;
  showIcon?: boolean;
}

export function BreakCard({
  isVisible,
  isBreakNow,
  endMinute,
  subjectColor,
  gradientColors,
  className,
  label,
  durationLabel,
  showIcon = true,
}: BreakCardProps) {
  const reduceMotion = useReducedMotion();
  const backgroundStyle =
    gradientColors && gradientColors.length >= 2
      ? {
          backgroundImage: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
        }
      : {
          backgroundColor: subjectColor || "var(--color-indigo-500)",
        };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={reduceMotion ? false : { height: 0, opacity: 0, marginBottom: 0 }}
          animate={{ height: 48, opacity: 1, marginBottom: 8 }}
          exit={{ height: 0, opacity: 0, marginBottom: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          whileHover={reduceMotion ? undefined : { scale: 1.015, y: -2 }}
          className={cn("overflow-hidden flex justify-center w-full", className)}
        >
          <div className="mx-6 h-12 rounded-[18px] w-full max-w-[calc(100%-48px)] bg-white dark:bg-zinc-900 shadow-[0_2px_5px_rgba(0,0,0,.05)] overflow-hidden relative flex items-center justify-center">
            <div
              className={cn(
                "absolute inset-0 z-0",
                isBreakNow ? "opacity-15" : "opacity-5"
              )}
              style={backgroundStyle}
            />

            <div className="relative z-10 flex flex-row items-center justify-center px-4">
              {showIcon && <motion.div
                key={isBreakNow ? "timer" : "coffee"}
                initial={reduceMotion ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 12,
                }}
                whileHover={reduceMotion ? undefined : { rotate: isBreakNow ? 12 : -8, scale: 1.12 }}
                className="mr-2"
              >
                {isBreakNow ? (
                  <Timer
                    size={16}
                    weight="bold"
                    className="text-zinc-900 dark:text-white"
                  />
                ) : (
                  <Coffee
                    size={16}
                    weight="regular"
                    className="text-zinc-500 dark:text-zinc-400"
                  />
                )}
              </motion.div>}

              <span
                className={cn(
                  "text-[13px] tracking-wide",
                  isBreakNow
                    ? "text-zinc-900 dark:text-white font-bold"
                    : "text-zinc-700 dark:text-zinc-300 font-semibold"
                )}
              >
                {isBreakNow
                  ? <>{label} <BreakCountdown endMinute={endMinute} /></>
                  : durationLabel}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
