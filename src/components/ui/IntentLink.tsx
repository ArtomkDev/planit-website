"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

// Keep secondary destinations off the first load, but start fetching on intent.
export function IntentLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "onFocus" | "onPointerEnter">) {
  const [active, setActive] = useState(false);
  return <Link {...props} prefetch={active ? null : false}
    onPointerEnter={() => setActive(true)} onFocus={() => setActive(true)} />;
}
