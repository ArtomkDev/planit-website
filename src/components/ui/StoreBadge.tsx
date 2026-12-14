import Image from "next/image";
import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { APP_STORE_URL, PLAY_MARKET_URL } from "@/lib/site";
import { cn } from "@/lib/utils/classNames";

// Official store artwork, used unmodified and without motion: Apple's black App Store badge (SVG from
// the App Store marketing toolbox) and Google's "Get it on Google Play" badge (PNG from play.google.com,
// trimmed only of its transparent margin so both badges share the same visible height).
// Each store allows one badge per layout; other store links on the page are text.
const stores = {
  appStore: {
    href: APP_STORE_URL,
    alt: "appStoreBadge",
    src: { uk: "/badges/app-store-uk-black.svg", en: "/badges/app-store-en-black.svg" },
    size: { uk: { width: 120.664, height: 41 }, en: { width: 119.664, height: 40 } },
  },
  googlePlay: {
    href: PLAY_MARKET_URL,
    alt: "googlePlayBadge",
    src: { uk: "/badges/google-play-uk.png", en: "/badges/google-play-en.png" },
    size: { uk: { width: 646, height: 192 }, en: { width: 564, height: 168 } },
  },
} as const;

export function StoreBadge({ store, className }: { store: keyof typeof stores; className?: string }) {
  const locale = useLocale() === "uk" ? "uk" : "en";
  const t = useTranslations("Navigation");
  const badge = stores[store];
  const { width, height } = badge.size[locale];

  // The link keeps the artwork's aspect ratio, so callers size it by height alone or let it grow by
  // --badge-ratio, which gives badges sharing a row the same height.
  const style = { aspectRatio: `${width} / ${height}`, "--badge-ratio": width / height } as CSSProperties;

  return (
    <a href={badge.href} target="_blank" rel="noopener noreferrer" style={style} className={cn("inline-flex h-11 min-w-0 shrink-0 rounded-[8px]", className)}>
      <Image src={badge.src[locale]} alt={t(badge.alt)} width={width} height={height} unoptimized className="h-full w-full" />
    </a>
  );
}
