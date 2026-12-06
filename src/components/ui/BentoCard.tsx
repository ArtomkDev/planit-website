"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { MouseEvent as ReactMouseEvent, useEffect, useRef, ReactNode } from "react";
import { fadeInUp } from "@/lib/framer-variants";
import { cn } from "@/lib/utils/classNames";

function withAlpha(color: string, alpha: number) {
  const match = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*[\d.]+)?\s*\)$/i.exec(color.trim());
  if (!match) return color;
  return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})`;
}

export interface BentoCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  colorPrimary?: string;
  colorSecondary?: string;
  spotlightColor?: string;
  pattern?: ReactNode;
}

export const BentoCard = ({
  children,
  className,
  contentClassName,
  colorPrimary = "rgba(99, 102, 241, 0.12)",
  colorSecondary = "rgba(168, 85, 247, 0.12)",
  spotlightColor = "rgba(99, 102, 241, 0.15)",
  pattern,
}: BentoCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const smoothMouseX = useSpring(mouseX, { stiffness: 220, damping: 26 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 220, damping: 26 });
  const smoothTiltX = useSpring(tiltX, { stiffness: 150, damping: 20 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(smoothTiltY, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(smoothTiltX, [-0.5, 0.5], ["-8deg", "8deg"]);

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!ref.current || reduceMotion) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    mouseX.set(localX);
    mouseY.set(localY);
    tiltX.set(localX / width - 0.5);
    tiltY.set(localY / height - 0.5);
  };

  const handleMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleMouseEnter = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!ref.current || reduceMotion) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const auraPrimary = withAlpha(colorPrimary, 0.28);
  const auraSecondary = withAlpha(colorSecondary, 0.22);
  const spotlightCore = withAlpha(spotlightColor, 0.24);
  const spotlightTail = withAlpha(colorSecondary, 0.08);
  const dotColor = withAlpha(spotlightColor, 0.48);
  const borderGlowColor = withAlpha(spotlightColor, 0.78);

  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${smoothMouseX}px ${smoothMouseY}px, ${spotlightCore}, ${spotlightTail} 48%, transparent 74%)`;
  const dotMask = useMotionTemplate`radial-gradient(260px circle at ${smoothMouseX}px ${smoothMouseY}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.45) 45%, transparent 100%)`;
  const borderGlow = useMotionTemplate`radial-gradient(280px circle at ${smoothMouseX}px ${smoothMouseY}px, ${borderGlowColor}, transparent 75%)`;

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      variants={fadeInUp}
      style={{ rotateX: reduceMotion ? 0 : rotateX, rotateY: reduceMotion ? 0 : rotateY, transformStyle: "preserve-3d" }}
      whileHover={reduceMotion ? undefined : { scale: 1.02 }}
      className={cn(
        "bento-card relative rounded-[28px] flex flex-col group group/card transform-gpu shadow-[0_18px_48px_-38px_var(--site-surface-shadow)] hover:shadow-[0_30px_60px_-24px_var(--site-surface-shadow)] transition-shadow duration-500",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[28px] border border-site-border/85 bg-site-surface/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-2xl transition-colors duration-500 group-hover/card:border-site-border-strong dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="absolute inset-0 z-0 overflow-hidden opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
          <div
            className="bento-spin-primary absolute -top-[85%] -left-[85%] h-[270%] w-[270%] opacity-85 blur-3xl mix-blend-normal dark:mix-blend-screen"
            style={{
              background: `conic-gradient(from 0deg at 50% 50%, ${auraPrimary} 0%, transparent 24%, ${auraSecondary} 52%, transparent 78%, ${auraPrimary} 100%)`,
            }}
          />
          <div
            className="bento-spin-secondary absolute -bottom-[45%] -right-[45%] h-[190%] w-[190%] opacity-75 blur-3xl mix-blend-normal dark:mix-blend-screen"
            style={{
              background: `radial-gradient(ellipse at center, ${auraSecondary} 0%, transparent 68%)`,
            }}
          />
          <motion.div
            className="absolute inset-0 z-10 motion-reduce:hidden"
            style={{ background: spotlight }}
          />
          <motion.div
            className="absolute inset-0 z-10 motion-reduce:hidden"
            style={{
              backgroundImage: `radial-gradient(circle, ${dotColor} 1.35px, transparent 1.5px)`,
              backgroundSize: "18px 18px",
              maskImage: dotMask,
              WebkitMaskImage: dotMask,
            }}
          />
        </div>
        {pattern && (
          <div className="absolute inset-0 z-0 opacity-40 mix-blend-overlay transition-opacity duration-500 group-hover/card:opacity-70 dark:opacity-60 dark:group-hover/card:opacity-80">
            {pattern}
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[28px] p-[1.5px] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 motion-reduce:hidden"
        style={{
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        }}
      >
        <motion.div className="absolute inset-0" style={{ background: borderGlow }} />
      </div>

      <div
        className={cn(
          "relative z-30 transform-gpu flex flex-col h-full p-6 sm:p-7",
          contentClassName
        )}
        style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }}
      >
        {children}
      </div>
    </motion.div>
  );
};

export interface ProximityBlockProps {
  children: ReactNode;
  className?: string;
  color?: string;
}

export const ProximityBlock = ({ children, className, color = "rgba(255, 255, 255, 0.4)" }: ProximityBlockProps) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    const cardElement = blockRef.current?.closest(".group\\/card");
    if (!cardElement) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!blockRef.current) return;
      const rect = blockRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    const handleMouseEnter = (e: MouseEvent) => {
      if (!blockRef.current) return;
      const rect = blockRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    cardElement.addEventListener("mousemove", handleMouseMove as EventListener);
    cardElement.addEventListener("mouseenter", handleMouseEnter as EventListener);

    return () => {
      cardElement.removeEventListener("mousemove", handleMouseMove as EventListener);
      cardElement.removeEventListener("mouseenter", handleMouseEnter as EventListener);
    };
  }, [mouseX, mouseY, reduceMotion]);

  const background = useMotionTemplate`radial-gradient(circle 100px at ${mouseX}px ${mouseY}px, ${color}, transparent 100%)`;

  return (
    <div
      ref={blockRef}
      style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
      className={cn("relative shrink-0 rounded-[inherit]", className)}
    >
      {children}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[inherit] p-[1.5px] pointer-events-none z-10 motion-reduce:hidden"
        style={{
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        }}
      >
        <motion.div
          className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-150"
          style={{ background }}
        />
      </div>
    </div>
  );
};
