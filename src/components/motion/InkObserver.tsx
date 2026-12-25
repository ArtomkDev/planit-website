"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Drawings below the fold wait with their first stroke until the reader reaches them.
// Without this script they simply finish drawing on load.
// Endless motion inside data-loop runs only while it is on screen.
export function InkObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const drawings = [...document.querySelectorAll<HTMLElement | SVGElement>("[data-ink]")]
      .filter(drawing => drawing.getBoundingClientRect().top > window.innerHeight * 0.88);
    for (const drawing of drawings) drawing.dataset.ink = "off";
    // Reading the layout drops the finished animations, so "wait" starts them from zero.
    void document.body.offsetWidth;
    for (const drawing of drawings) drawing.dataset.ink = "wait";

    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.ink = "play";
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    for (const drawing of drawings) observer.observe(drawing);

    const loops = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) target.toggleAttribute("data-rest", !isIntersecting);
    }, { rootMargin: "120px 0px" });
    for (const loop of document.querySelectorAll("[data-loop]")) loops.observe(loop);
    return () => {
      observer.disconnect();
      loops.disconnect();
      for (const drawing of drawings) drawing.dataset.ink = "play";
    };
  }, [pathname]);

  return null;
}
