// components/ui/BreakCard.tsx
"use client";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Timer, Coffee } from "@phosphor-icons/react";
import { cn } from "@/lib/utils/classNames";

export interface BreakCardProps {
  isVisible: boolean;
  isBreakNow: boolean;
  timeLeft?: string | null;
  timeRange?: string;
  durationMinutes: number;
  subjectColor?: string;
  gradientColors?: string[];
  className?: string;
  label?: string;
  leftLabel?: string;
  minutesLabel?: string;
  showIcon?: boolean;
  onClick?: () => void;
  expanded?: boolean;
  ariaLabel?: string;
}

export function BreakCard({
  isVisible,
  isBreakNow,
  timeLeft,
  timeRange,
  durationMinutes,
  subjectColor,
  gradientColors,
  className,
  label = "Break",
  leftLabel = "Left",
  minutesLabel = "min",
  showIcon = true,
  onClick,
  expanded,
  ariaLabel,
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

  const innerContent = (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 z-0",
          isBreakNow ? "opacity-15" : "opacity-5"
        )}
        style={backgroundStyle}
      />

      <div className="relative z-10 flex flex-row items-center justify-center gap-2 px-4">
        {showIcon && (
          <motion.div
            key={isBreakNow ? "timer" : "coffee"}
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 12,
            }}
            className="shrink-0"
          >
            {isBreakNow ? (
              <Timer
                size={16}
                weight="bold"
                aria-hidden="true"
                className="text-site-text"
              />
            ) : (
              <Coffee
                size={16}
                weight="regular"
                aria-hidden="true"
                className="text-site-muted"
              />
            )}
          </motion.div>
        )}

        <span
          className={cn(
            "text-[13px] tracking-wide tabular-nums",
            isBreakNow
              ? "text-site-text font-bold"
              : "text-site-muted font-semibold"
          )}
        >
          {isBreakNow
            ? `${leftLabel} ${timeLeft}`
            : `${label} ${durationMinutes} ${minutesLabel}`}
        </span>

        {timeRange && (
          <span className="text-[11px] font-medium tabular-nums text-site-soft">
            {timeRange}
          </span>
        )}
      </div>
    </>
  );

  const shellClass = cn(
    "mx-6 h-12 rounded-[18px] w-full max-w-[calc(100%-48px)] border border-site-border/75 bg-site-surface shadow-[0_2px_5px_rgba(0,0,0,.05)] overflow-hidden relative flex items-center justify-center",
    onClick && "cursor-pointer transition-colors hover:border-site-border-strong"
  );

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={reduceMotion ? false : { height: 0, opacity: 0, marginBottom: 0 }}
          animate={{ height: 48, opacity: 1, marginBottom: 8 }}
          exit={{ height: 0, opacity: 0, marginBottom: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={cn("overflow-hidden flex justify-center w-full", className)}
        >
          {onClick ? (
            <button
              type="button"
              onClick={onClick}
              aria-expanded={expanded}
              aria-label={ariaLabel}
              className={shellClass}
            >
              {innerContent}
            </button>
          ) : (
            <div className={shellClass}>{innerContent}</div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
