"use client";

import { motion, useReducedMotion } from "framer-motion";

// The label and focus stay in place. Only the background travels between choices.
export function ChoiceMarker({ group }: { group: "reminder" }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      layoutId={`choice-${group}`}
      initial={false}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 560, damping: 42, mass: 0.8 }}
      className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] border border-brand-strong bg-brand-soft"
    />
  );
}
