"use client";

import { useEffect, useRef, useState } from "react";

const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
const priceId = process.env.NEXT_PUBLIC_ORBIT_PRICE_ID;
let preview: Promise<string | null> | undefined;
let expires = 0;

async function previewPrice(): Promise<string | null> {
  if (!token?.startsWith("live_") || !priceId?.startsWith("pri_")) return null;
  const response = await fetch("https://api.paddle.com/pricing-preview", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Clienttoken": token },
    body: JSON.stringify({ items: [{ price_id: priceId, quantity: 1 }] }),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const result = await response.json();
  const item = result.data?.details?.line_items?.[0];
  const total = item?.formatted_totals?.total;
  return item?.price?.id === priceId && typeof total === "string" && total.trim() ? total : null;
}

export function OrbitPrice({ fallback, period }: { fallback?: string; period?: string }) {
  const label = useRef<HTMLSpanElement>(null);
  const [price, setPrice] = useState<string | null>(null);

  useEffect(() => {
    const element = label.current;
    if (!element) return;
    let active = true;
    const details = element.closest("details");
    function showPrice() {
      if (details && !details.open) return;
      details?.removeEventListener("toggle", showPrice);
      if (!preview || Date.now() >= expires) {
        expires = Date.now() + 5 * 60_000;
        preview = previewPrice().catch(() => null);
      }
      preview.then(value => {
        if (!value) expires = 0;
        if (active) setPrice(value);
      });
    }
    details?.addEventListener("toggle", showPrice);
    showPrice();
    return () => {
      active = false;
      details?.removeEventListener("toggle", showPrice);
    };
  }, []);

  return (
    <span ref={label} className="inline-block" data-orbit-price="" data-amount={price ? "" : undefined} aria-live="polite">
      {price ? <>{price}{period && <span className="text-sm font-normal tracking-normal sm:text-base"> {period}</span>}</> : fallback}
    </span>
  );
}
