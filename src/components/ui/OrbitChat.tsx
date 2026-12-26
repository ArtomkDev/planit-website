"use client";

import { ArrowRight, ArrowsLeftRight, Atom, Calculator, FilePdf, Palette, Paperclip } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AssistantMark } from "./AssistantMark";
import { OrbitBrandLogo } from "./BrandIcons";
import { SubjectPattern } from "./SubjectPattern";
import styles from "./OrbitChat.module.css";

const requests = [
  { id: "style", Icon: Palette },
  { id: "move", Icon: ArrowsLeftRight },
  { id: "attach", Icon: Paperclip },
] as const;
// Indexes follow DecorativeCards.subjects. The assistant matches pictures to subjects the same way.
const decorated = [
  { subject: 5, time: "09:00", picture: "fox" },
  { subject: 3, time: "10:40", picture: "rocket" },
  { subject: 10, time: "12:20", picture: "frog" },
];
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
type Phase = "ready" | "typing" | "thinking" | "done";

export function OrbitChat({ replies }: { replies: { free: string; orbit: string } }) {
  const t = useTranslations("OrbitChat");
  const nav = useTranslations("Navigation");
  const days = useTranslations("Hero.preview.days");
  const subjects = useTranslations("DecorativeCards").raw("subjects");
  const locale = useLocale();
  const banner = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  // The finished example is the markup, so the block makes sense before and without scripts.
  const [{ active, phase, played }, setChat] = useState({ active: 0, phase: "done" as Phase, played: false });
  const [announce, setAnnounce] = useState(false);

  // The sky stays active on return, independently of the one-time chat example.
  useEffect(() => {
    const element = banner.current;
    if (!element) return;
    let inView = false;
    const sync = () => element.toggleAttribute("data-sky-active", inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!screen.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      if (motion.matches || document.hidden) {
        setChat(chat => chat.phase === "done" ? chat : { ...chat, phase: "done", played: true });
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (motion.matches || document.hidden) {
        finish();
      } else if (entry.intersectionRatio >= 0.55) {
        observer.disconnect();
        setChat(chat => chat.played ? chat : { ...chat, phase: "typing", played: true });
      } else {
        setChat(chat => chat.played ? chat : { ...chat, phase: "ready" });
      }
    }, { threshold: [0, 0.55] });
    observer.observe(screen.current);
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", finish);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    };
  }, []);

  useEffect(() => {
    if (phase === "ready" || phase === "done") return;
    // One transition per phase, independent of the length and language of the message.
    const timer = window.setTimeout(() => {
      setChat(chat => chat.active === active && chat.phase === phase
        ? { ...chat, phase: phase === "typing" ? "thinking" : "done" }
        : chat);
    }, phase === "typing" ? 380 : 560);
    return () => window.clearTimeout(timer);
  }, [active, phase]);

  function play(index: number) {
    setAnnounce(true);
    setChat({ active: index, phase: prefersStill() ? "done" : "typing", played: true });
  }
  const layer = (index: number) => ({ "data-on": index === active, "aria-hidden": index !== active });

  return (
    <section ref={banner} id="orbit-plan" aria-labelledby="orbit-plan-title" className={styles.banner}>
      <div>
        <div className="mb-4 flex items-center gap-2 font-black">
          <OrbitBrandLogo className="size-9" />{nav("orbit")}
        </div>
        <h3 id="orbit-plan-title" className="max-w-lg text-balance text-3xl font-black leading-[1.06] tracking-tight lg:text-5xl">
          {t("title")}
        </h3>
        <p className="mt-3 max-w-md text-pretty font-medium text-indigo-100 lg:text-lg">
          {t("body")}
        </p>
        <p className="mt-4 max-w-sm text-pretty text-sm leading-6 text-indigo-200">{t("limits", replies)}</p>
      </div>
      <div ref={screen} data-demo="orbit" data-phase={phase} className={styles.screen}>
        <div className={styles.heading}><strong>{t("schedule")}</strong><span>{t("example")}</span></div>
        <div aria-hidden="true" className={styles.layers}>
          <div {...layer(0)} className={styles.classes}>
            {decorated.map(({ subject, time, picture }) => (
              <div key={picture}>
                <Image src={`/images/pictures/${picture}.svg?v=1`} alt="" fill unoptimized />
                <span>{time}</span><strong>{subjects[subject]}</strong>
              </div>
            ))}
          </div>
          <div {...layer(1)} className={styles.week}>
            {(["mon", "tue", "wed", "thu", "fri"] as const).map(day => <div key={day}><span>{days(day)}</span></div>)}
            <i className={styles.origin} />
            <b className={styles.moving}><Calculator size={24} weight="fill" /></b>
          </div>
          <div {...layer(2)} className={styles.files}>
            <div className={styles.lesson}>
              <SubjectPattern icon={Atom} color="#fff" className={styles.pattern} />
              <span>10:40</span><strong>{subjects[3]}</strong>
            </div>
            <div className={styles.slot}><p><FilePdf size={24} weight="fill" />{t("file")}</p></div>
          </div>
        </div>
        <div className={`${styles.layers} ${styles.sent}`}>
          {requests.map(({ id }, index) => (
            <p key={id} {...layer(index)}>
              {t(`${id}.request`)}
              {id === "attach" && <span><Paperclip size={15} weight="bold" aria-hidden="true" />{t("file")}</span>}
            </p>
          ))}
        </div>
        <div className={styles.reply}>
          <AssistantMark className={styles.planet}
            state={phase === "typing" ? "listening" : phase === "thinking" ? "thinking" : phase === "done" && played ? "answered" : "idle"} />
          <p role={announce ? "status" : undefined} aria-atomic="true">
            <span className={styles.answers}>
              {requests.map(({ id }, index) => (
                <strong aria-hidden={phase !== "done" || index !== active || undefined} key={id}>{t(`${id}.answer`)}</strong>
              ))}
              {phase !== "done" && <strong key={phase}>{t(phase === "thinking" ? "thinking" : "hello")}</strong>}
            </span>
            <span className={styles.note}>{t("ready")}</span>
          </p>
        </div>
        <div data-requires-script="" className={styles.compose}>
          <div role="group" aria-label={t("examples")} className={styles.chips}>
            {requests.map(({ id, Icon }, index) => (
              <button key={id} type="button" aria-pressed={index === active} onClick={() => play(index)}>
                <Icon size={20} weight="bold" aria-hidden="true" />{t(`${id}.chip`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Link className={styles.link} href={`/${locale}/orbit`}>
        {t("link")}<ArrowRight weight="bold" size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
