import { useLocale, useTranslations } from "next-intl";
import { APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";
import { cn } from "@/lib/utils/classNames";

// Official files, unchanged. `box` leaves out their empty margins, so the visible badge gets the full height.
const badges = {
  ios: {
    href: APP_STORE_URL,
    uk: { src: "/images/stores/app-store-uk.svg", width: 120.664, height: 41, box: "0 0 119.664 40" },
    en: { src: "/images/stores/app-store-en.svg", width: 119.664, height: 40, box: "0 0 119.664 40" },
  },
  android: {
    href: PLAY_MARKET_URL,
    uk: { src: "/images/stores/google-play-uk.png", width: 646, height: 250, box: "0 29 646 192" },
    en: { src: "/images/stores/google-play-en.png", width: 646, height: 250, box: "41 41 564 168" },
  },
};

// Apple and Google forbid recolouring, tilting or animating a badge, so it has no hover or press effect.
export function StoreBadge({ platform, className }: { platform: keyof typeof badges; className?: string }) {
  const t = useTranslations("Platforms.items");
  const locale = useLocale() === "en" ? "en" : "uk";
  const { href, [locale]: { src, width, height, box } } = badges[platform];

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-store-badge={platform}
      className={cn("inline-flex min-h-11 w-fit shrink-0 items-center rounded-lg", className)}>
      <svg role="img" aria-label={t(`${platform}.download`)} viewBox={box} className="h-(--badge-height,3rem) w-auto">
        <image href={src} width={width} height={height} />
      </svg>
    </a>
  );
}
