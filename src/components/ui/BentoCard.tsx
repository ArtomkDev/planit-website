"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { MouseEvent as ReactMouseEvent, useEffect, useRef, ReactNode } from "react";
import { fadeInUp } from "@/lib/framer-variants";
import { cn } from "@/lib/utils/classNames";

export interface BentoCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  spotlightColor?: string;
  pattern?: ReactNode;
  /** Keeps the card from tilting and lifting, for content that must not move. */
  still?: boolean;
}

export const BentoCard = ({
  children,
  className,
  contentClassName,
  spotlightColor = "rgba(99, 102, 241, 0.15)",
  pattern,
  still,
}: BentoCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const flat = reduceMotion || still;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const smoothMouseX = useSpring(mouseX, { stiffness: 200, damping: 25 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 200, damping: 25 });
  const smoothTiltX = useSpring(tiltX, { stiffness: 150, damping: 20 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(smoothTiltY, [-0.5, 0.5], ["2deg", "-2deg"]);
  const rotateY = useTransform(smoothTiltX, [-0.5, 0.5], ["-2deg", "2deg"]);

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

  const spotlight = useMotionTemplate`radial-gradient(700px circle at ${smoothMouseX}px ${smoothMouseY}px, ${spotlightColor}, transparent 100%)`;

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      variants={fadeInUp}
      style={{ rotateX: flat ? 0 : rotateX, rotateY: flat ? 0 : rotateY, transformStyle: "preserve-3d" }}
      whileHover={flat ? undefined : { y: -2 }}
      className={cn(
        "relative rounded-[1.75rem] flex flex-col group group/card perspective-1000 transform-gpu shadow-[0_18px_48px_-38px_var(--site-surface-shadow)] hover:shadow-[0_30px_60px_-24px_var(--site-surface-shadow)] transition-shadow duration-500",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[1.75rem] border border-site-border/85 bg-site-surface/82 backdrop-blur-2xl transition-colors duration-500 group-hover/card:border-site-border-strong">
        <div className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 overflow-hidden z-0">
          <motion.div
            className="absolute inset-0 z-10 opacity-80"
            style={{ background: spotlight }}
          />
        </div>
        {pattern && (
          <div className="absolute inset-0 opacity-40 dark:opacity-60 transition-opacity duration-500 mix-blend-overlay group-hover/card:opacity-70 dark:group-hover/card:opacity-80 z-0">
            {pattern}
          </div>
        )}
      </div>

      <div
        className={cn(
          "relative z-30 transform-gpu flex flex-col h-full p-8 md:p-10",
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
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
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
  }, [mouseX, mouseY]);

  const background = useMotionTemplate`radial-gradient(circle 100px at ${mouseX}px ${mouseY}px, ${color}, transparent 100%)`;

  return (
    <div 
      ref={blockRef} 
      style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
      className={cn("relative shrink-0 rounded-[inherit]", className)}
    >
      {children}
      <div
        className="absolute inset-0 rounded-[inherit] p-[1.5px] pointer-events-none z-10"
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
