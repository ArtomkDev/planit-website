"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { Moon, Sun } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    ready: Promise<void>;
  };
};

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("Navigation");
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    const nextTheme = theme === "dark" ? "light" : "dark";
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
    const y = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;

    if (!reduceMotion) {
      window.dispatchEvent(
        new CustomEvent("planit:pixel-pulse", {
          detail: { clientX: x, clientY: y },
        }),
      );
    }

    const doc = document as DocumentWithViewTransition;
    if (reduceMotion || typeof doc.startViewTransition !== "function") {
      setTheme(nextTheme);
      return;
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    void transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 480,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // Fallback already applied via setTheme inside startViewTransition.
      });
  }

  return (
    <motion.button
      type="button"
      whileHover={reduceMotion ? undefined : { scale: 1.05 }}
      whileTap={reduceMotion ? undefined : { scale: 0.95 }}
      onClick={handleToggle}
      className="relative inline-flex header-icon cursor-pointer transition-colors will-change-transform"
      aria-label={t("theme")}
      aria-pressed={mounted ? theme === "dark" : undefined}
    >
      <motion.div
        initial={false}
        animate={{
          rotate: mounted && theme === "dark" ? 360 : 0,
          scale: mounted ? 1 : 0.8,
          opacity: mounted ? 1 : 0,
        }}
        transition={{ duration: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute flex items-center justify-center will-change-[opacity,transform]"
      >
        {mounted && theme === "dark" ? (
          <Moon weight="duotone" aria-hidden="true" className="h-5 w-5 text-brand" />
        ) : (
          <Sun weight="duotone" aria-hidden="true" className="h-5 w-5 text-amber-700" />
        )}
      </motion.div>
    </motion.button>
  );
};
