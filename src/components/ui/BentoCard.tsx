"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeInUp } from "@/lib/framer-variants";
import { cn } from "@/lib/utils/classNames";

export interface BentoCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  still?: boolean;
}

// Keep copy, controls and store badges on a steady surface. Only the
// illustration inside the card reacts to the pointer.
export function BentoCard({ children, className, contentClassName, still }: BentoCardProps) {
  return (
    <motion.div
      variants={still ? undefined : fadeInUp}
      className={cn(
        "group relative flex flex-col rounded-3xl border border-site-border bg-site-surface shadow-[0_15px_36px_-28px_var(--site-surface-shadow)] transition-colors duration-200 focus-within:border-site-border-strong",
        className,
      )}
    >
      <div className={cn("relative flex h-full flex-col p-6", contentClassName)}>
        {children}
      </div>
    </motion.div>
  );
}
