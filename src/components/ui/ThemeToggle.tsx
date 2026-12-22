"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { Moon, Sun } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("Navigation");
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return (
    <motion.button
      whileHover={reduce ? undefined : { scale: 1.04 }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-site-border-strong/70 bg-site-surface-muted/75 text-site-text backdrop-blur-md outline-none transition-colors hover:bg-site-surface focus-visible:ring-2 focus-visible:ring-brand"
      aria-label={t("theme")}
    >
      <motion.div
        initial={false}
        animate={{
          rotate: mounted && theme === "dark" ? -16 : 0,
          scale: mounted ? 1 : 0.8,
          opacity: mounted ? 1 : 0,
        }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 430, damping: 32 }}
        className="absolute flex items-center justify-center"
      >
        {mounted && theme === "dark" ? (
          <Moon weight="duotone" className="h-5 w-5 text-brand" />
        ) : (
          <Sun weight="duotone" className="h-5 w-5 text-amber-500" />
        )}
      </motion.div>
    </motion.button>
  );
};
