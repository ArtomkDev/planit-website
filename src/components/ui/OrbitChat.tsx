"use client";

import { ArrowRight, ArrowUp, ArrowsLeftRight, Atom, Calculator, FilePdf, Palette, Paperclip } from "@phosphor-icons/react";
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
  const [{ active, phase, typed, played }, setChat] = useState({ active: 0, phase: "done" as Phase, typed: 0, played: false });
  const [announce, setAnnounce] = useState(false);
  const request = t(`${requests[active].id}.request`);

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
    if (prefersStill() || !screen.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.55) {
        observer.disconnect();
        setChat(chat => chat.played ? chat : { ...chat, phase: "typing", typed: 0, played: true });
      } else {
        setChat(chat => chat.played ? chat : { ...chat, phase: "ready" });
      }
    }, { threshold: [0, 0.55] });
    observer.observe(screen.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase === "ready" || phase === "done") return;
    const finished = typed === request.length;
    const delay = phase === "thinking" ? 2100 : finished ? 450 : typed ? 30 + (typed * 37) % 41 : 500;
    const timer = setTimeout(() => setChat(chat => phase === "thinking" ? { ...chat, phase: "done" }
      : finished ? { ...chat, phase: "thinking" } : { ...chat, typed: typed + 1 }), delay);
    return () => clearTimeout(timer);
  }, [phase, typed, request.length]);

  function play(index: number) {
    setAnnounce(true);
    setChat({ active: index, phase: prefersStill() ? "done" : "typing", typed: 0, played: true });
  }
  const layer = (index: number) => ({ "data-on": index === active, "aria-hidden": index !== active });
  const reply = phase === "done" ? t(`${requests[active].id}.answer`) : t(phase === "thinking" ? "thinking" : "hello");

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
          {t("body", replies)}
        </p>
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
          <p role={announce ? "status" : undefined}>
            <strong key={reply}>{reply}</strong>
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
          <div aria-hidden="true" className={styles.input}>
            <div className={styles.layers}>
              {requests.map(({ id }) => <span key={id} data-on="false">{t(`${id}.request`)}</span>)}
              {phase === "typing"
                ? <span data-on="true">{request.slice(0, typed)}<i className={styles.caret} /></span>
                : <span data-on="true" className={styles.placeholder}>{t("placeholder")}</span>}
            </div>
            <span className={styles.send} data-full={phase === "typing" && typed > 0}><ArrowUp size={20} weight="bold" /></span>
          </div>
        </div>
      </div>
      <Link className={styles.link} href={`/${locale}/orbit`}>
        {t("link")}<ArrowRight weight="bold" size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
