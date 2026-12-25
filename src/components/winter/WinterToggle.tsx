"use client";

import { Snowflake } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { setWinter, useWinter, useWinterSeason } from "@/lib/winter";

export function WinterToggle() {
  const t = useTranslations("Navigation");
  const season = useWinterSeason();
  const winter = useWinter();
  if (!season) return null;

  return (
    <button type="button" aria-pressed={winter} aria-label={t("winter")} title={t("winter")} onClick={() => setWinter(!winter)}
      className="header-icon inline-flex">
      <Snowflake aria-hidden="true" size={20} weight="bold" className={winter ? "text-[#2f6fc4] dark:text-[#a9ccff]" : "opacity-45"} />
    </button>
  );
}
