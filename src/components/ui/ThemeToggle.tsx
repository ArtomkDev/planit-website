"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { Moon, Sun } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("Navigation");
  const reduce = useReducedMotion();

  return (
    <motion.button
      whileHover={reduce ? undefined : { scale: 1.04 }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-site-border-strong/70 bg-site-surface-muted/75 text-site-text backdrop-blur-md outline-none transition-colors hover:bg-site-surface focus-visible:ring-2 focus-visible:ring-brand"
      aria-label={t("theme")}
    >
      <Sun aria-hidden="true" weight="duotone" className="size-5 text-amber-500 dark:hidden" />
      <Moon aria-hidden="true" weight="duotone" className="hidden size-5 -rotate-16 text-brand dark:block" />
    </motion.button>
  );
};
