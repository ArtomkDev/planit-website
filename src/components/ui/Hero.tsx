import { FirstVisitConsent } from "./CookieConsent";
import { HeroExamples } from "./HeroExamples";
import { PixelDisplay } from "./PixelDisplay";
import { Snowfall } from "@/components/winter/Snowfall";

export function Hero() {
  return (
    <section id="top" className="relative -mt-16 overflow-hidden bg-site-bg pt-16 transition-colors duration-500">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,var(--brand-soft),transparent_34%),linear-gradient(var(--site-grid)_1px,transparent_1px),linear-gradient(90deg,var(--site-grid)_1px,transparent_1px)] bg-[size:auto,44px_44px,44px_44px] opacity-65 dark:opacity-30" />
      <PixelDisplay />
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 pb-10 sm:pb-14">
        <HeroExamples />
        <FirstVisitConsent />
      </div>
      <div aria-hidden="true" data-snow="34" className="absolute inset-x-0 bottom-0" />
      <Snowfall />
    </section>
  );
}
