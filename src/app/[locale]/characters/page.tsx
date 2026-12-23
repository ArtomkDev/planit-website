import { ArrowDown, ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { AccentRule } from "@/components/ui/AccentRule";
import { AssistantMark } from "@/components/ui/AssistantMark";
import { CharacterScene } from "@/components/ui/CharacterScene";
import { createPageMetadata } from "@/lib/seo";
import styles from "./names.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Characters" });
  return createPageMetadata({ locale, path: "/characters", title: t("title"), description: t("description") });
}

const heading = "text-balance text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl";
const paragraphs = "mt-4 space-y-3 text-pretty leading-7 text-site-muted lg:text-lg lg:leading-8";
const quote = "my-5! w-fit rounded-[1.5rem_1.5rem_1.5rem_0.3rem] px-5 py-4 text-xl font-black tracking-tight text-site-text lg:text-3xl";
const chapter = "grid scroll-mt-24 items-center gap-6 border-t border-site-border pt-12 md:grid-cols-2 md:gap-9 md:pt-20 lg:gap-16";

const names = {
  plum: (name: ReactNode) => <span data-character="plum">{name}</span>,
  blym: (name: ReactNode) => <span data-character="blym">{name}</span>,
  orbi: (name: ReactNode) => <span data-character="orbi">{name}</span>,
};

// Place the chat's animated planet in the coordinate space of each illustration.
const scenes = {
  flight: { height: 372, state: "idle", position: "left-[14%] top-[25%] w-[24%]" },
  orbi: { height: 236, state: "thinking", position: "left-[53%] top-[47%] w-[56%]" },
  map: { height: 300, state: "answered", position: "left-[78%] top-[49%] w-[38%]" },
  concert: { height: 236, state: "listening", position: "left-[78%] top-[42%] w-[36%]" },
} as const;

function OrbiScene({ scene, alt, className = "" }: { scene: keyof typeof scenes; alt: string; className?: string }) {
  const { height, state, position } = scenes[scene];
  const cover = scene === "flight";
  return (
    <div className={`relative ${className}`}>
      <CharacterScene src={`/images/characters/${scene}.svg`} alt={alt} width={cover ? 600 : 400} height={height}
        fetchPriority={cover ? "high" : undefined} className="w-full rounded-3xl" />
      {/* Trigger the one-off answer when Orbi's face reaches the viewport. */}
      <span data-ink="" className={`pointer-events-none absolute h-px -translate-x-1/2 ${position}`}>
        <AssistantMark state={state} className="block w-full -translate-y-1/2" />
      </span>
    </div>
  );
}

export default async function CharactersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Characters");
  const rich = (key: Parameters<typeof t>[0]) => t.rich(key, names);

  return (
    <article className={`${styles.page} mx-auto w-full max-w-7xl space-y-12 px-4 pt-5 pb-16 sm:px-6 md:space-y-20 md:pt-8 md:pb-24`}>
      <header className={`${styles.sky} grid items-center gap-4 rounded-[2rem] bg-[#282052] bg-[radial-gradient(ellipse_at_70%_24%,#8554d9,transparent_65%)] px-5 pt-4 pb-8 text-white sm:px-10 md:grid-cols-[5fr_6fr] md:py-10 lg:p-14`}>
        <OrbiScene scene="flight" alt={t("flightAlt")} className="mx-auto w-full max-w-md md:col-start-2 md:row-start-1 md:max-w-none" />
        <div>
          <p className="flex items-center gap-3 font-bold text-[#8ff4d9] [--brand:#8ff4d9]">
            <AccentRule />{t("eyebrow")}
          </p>
          <h1 className="mt-3 text-balance text-[clamp(2rem,8vw,4.75rem)] leading-[1.08] font-black tracking-tight md:text-[clamp(2.5rem,5.55vw,4.75rem)]">
            {rich("heading")}
          </h1>
          <p className="mt-3 max-w-md text-pretty leading-relaxed text-white/90 lg:text-xl lg:leading-8">{rich("intro")}</p>
          <Link href="#story" className="planit-press mt-6 inline-flex min-h-12 items-center gap-3 rounded-2xl bg-[#ffda72] px-5 py-3 text-sm font-bold text-[#30203b] transition-colors hover:bg-[#ffe8a9] focus-visible:outline-white sm:text-base">
            {t("link")}<ArrowDown aria-hidden="true" weight="bold" size={18} className="shrink-0" />
          </Link>
        </div>
      </header>

      <div className="grid gap-7 lg:grid-cols-3 lg:gap-5 xl:gap-7">
        {(["plum", "blym", "orbi"] as const).map(id => (
          <section key={id} id={id} className="scroll-mt-24 overflow-hidden rounded-3xl border border-site-border bg-site-surface md:max-lg:grid md:max-lg:grid-cols-[2fr_3fr] md:max-lg:items-center md:max-lg:pl-5">
            {id === "orbi" ? <OrbiScene scene={id} alt={t("orbi.alt")} /> : (
              <CharacterScene src={`/images/characters/${id}.svg`} alt={t(`${id}.alt`)} width={400} height={236}
                className="w-full rounded-3xl" />
            )}
            <div className="p-5 sm:p-7 lg:p-5 xl:p-7">
              <h2 className={heading}>{names[id](t(`${id}.name`))}</h2>
              <p className="mt-1 text-lg font-bold">{rich(`${id}.role`)}</p>
              <div className="mt-4 space-y-3 text-pretty leading-7 text-site-muted">
                <p>{rich(`${id}.origin`)}</p>
                <p>{rich(`${id}.habit`)}</p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section id="story" className={chapter}>
        <CharacterScene src="/images/characters/thanks.svg" version={3} alt={t("story.alt")} width={400} height={300}
          className="w-full rounded-3xl md:col-start-2 md:row-start-1" />
        <div className="px-1 sm:px-3">
          <h2 className={heading}>{rich("story.title")}</h2>
          <div className={paragraphs}>
            <p>{rich("story.miss")}</p>
            <p>{rich("story.jump")}</p>
            <blockquote className={`${quote} bg-brand-pink/10`}>{rich("story.quote")}</blockquote>
            <p>{rich("story.third")}</p>
            <p>{rich("story.joke")}</p>
          </div>
        </div>
      </section>

      <section className={chapter}>
        <OrbiScene scene="map" alt={t("map.alt")} />
        <div className="px-1 sm:px-3">
          <h2 className={heading}>{t("map.title")}</h2>
          <div className={paragraphs}>
            <p>{rich("map.tickles")}</p>
            <p>{rich("map.show")}</p>
            <blockquote className={`${quote} bg-brand-teal-strong/10`}>{t("map.quote")}</blockquote>
            <p>{rich("map.time")}</p>
          </div>
        </div>
      </section>

      <section className={chapter}>
        <OrbiScene scene="concert" alt={t("concert.alt")} className="md:col-start-2 md:row-start-1" />
        <div className="px-1 sm:px-3">
          <h2 className={heading}>{rich("concert.title")}</h2>
          <div className={paragraphs}>
            <p>{rich("concert.chorus")}</p>
            <p>{rich("concert.early")}</p>
          </div>
        </div>
      </section>

      <section className={`${styles.sky} grid gap-5 overflow-hidden rounded-[2rem] bg-[#2c2357] bg-[radial-gradient(ellipse_at_20%_45%,#553e9c,transparent_60%)] px-5 py-8 text-white sm:p-10 lg:grid-cols-[52fr_48fr] lg:items-center lg:gap-0 lg:p-0`}>
        <CharacterScene
          src="/images/characters/atlas.svg"
          version={4}
          alt={t("night.alt")}
          width={376}
          height={345}
          className="relative mx-auto aspect-[376/229] w-full max-w-md rounded-3xl lg:mx-0 lg:min-h-full lg:w-[108%] lg:max-w-none lg:rounded-none lg:[mask-image:linear-gradient(to_right,black_72%,rgba(0,0,0,0.8)_78%,transparent_94%)] [&>img]:absolute [&>img]:inset-0 [&>img]:h-full [&>img]:object-cover"
        />
        <div className="relative lg:py-10 lg:pr-10 xl:py-14 xl:pr-14">
          <h2 className="text-balance text-3xl font-black tracking-tight sm:text-4xl lg:text-[clamp(2.25rem,3.75vw,3rem)]">{t("night.title")}</h2>
          <div className="mt-4 space-y-3 text-pretty leading-7 text-white/90">
            <p>{rich("night.signals")}</p>
            <p>{rich("night.wish")}</p>
            <p className="font-bold text-white">{rich("night.end")}</p>
          </div>
          <Link href={`/${locale}/orbit`} className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-white underline-offset-4 hover:underline focus-visible:outline-white">
            <span>{rich("night.orbit")}</span><ArrowRight size={20} weight="bold" aria-hidden="true" className="shrink-0" />
          </Link>
          <Link href={`/${locale}/getting-started`} className="flex min-h-11 w-fit items-center font-semibold text-white underline underline-offset-4 focus-visible:outline-white">
            {t("night.start")}
          </Link>
        </div>
      </section>
    </article>
  );
}
