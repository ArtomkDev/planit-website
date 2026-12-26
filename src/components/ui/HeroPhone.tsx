"use client";

import { ArrowCounterClockwise, ArrowsLeftRight, CalendarDots, Check, CheckSquare, Coffee, Timer, GearSix, MapPin, Moon, Sun, User, X } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion, type MotionStyle, useIsPresent, useReducedMotion, useSpring } from "framer-motion";
import { useRef, useState, type TouchEvent } from "react";
import { addDays, cycleDay, getDateKey } from "@/lib/demo-schedule";
import { BreakCountdown } from "./BreakCard";
import { useExampleTasks } from "./ExampleTasks";
import { LessonCard, type LessonData } from "./LessonCard";
import { useTheme } from "@/components/providers/ThemeProvider";
import styles from "./HeroPhone.module.css";

const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const tabs = [["schedule", CalendarDots], ["tasks", CheckSquare], ["settings", GearSix]] as const;
const accents = ["#2563eb", "#c2256b", "#15803d", "#7c3aed"];
const glide = { type: "spring", stiffness: 480, damping: 39, mass: .82 } as const;

function Selection({ index, className }: { index: number; className: string }) {
  const reduce = useReducedMotion();
  return <motion.span className={className} aria-hidden="true" initial={false}
    animate={{ x: `${index * 100}%` }} transition={reduce ? { duration: 0 } : glide} />;
}

function ClassSheet({ name, close, children }: { name: string; close: () => void; children: React.ReactNode }) {
  const present = useIsPresent();
  const reduce = useReducedMotion();
  return (
    <div className={styles.sheet} inert={!present} onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <motion.button type="button" tabIndex={-1} aria-hidden="true" className={styles.backdrop} onClick={close}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .18 }} />
      <motion.div role="group" aria-label={name} initial={{ y: "100%" }} animate={{ y: "0%" }}
        exit={{ y: "100%", transition: { type: "tween", duration: reduce ? 0 : .2, ease: [.4, 0, 1, 1] } }}
        transition={reduce ? { duration: 0 } : glide}>
        {children}
      </motion.div>
    </div>
  );
}

export interface ScheduleDay {
  day: number;
  week: number;
  weekday: string;
  lessons: LessonData[];
}

export function HeroPhone({ day, week, weekday, lessons, pause, clock, selected, automatic, breakEnd, onMove, onReset }: ScheduleDay & {
  pause: number;
  clock: Date | null;
  selected: Date | null;
  automatic: boolean;
  breakEnd: number | null;
  onMove: (offset: number) => void;
  onReset: () => void;
}) {
  const t = useTranslations("Hero");
  const cards = useTranslations("DecorativeCards");
  const locale = useLocale();
  const { theme } = useTheme();
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("schedule");
  const [open, setOpen] = useState<string | null>(null);
  const { done, toggle } = useExampleTasks();
  const [look, setLook] = useState<"light" | "dark">();
  const [accent, setAccent] = useState(accents[0]);
  const [touched, setTouched] = useState(false);
  const [direction, setDirection] = useState(0);
  const reduce = useReducedMotion();
  const drag = useSpring(0, glide);
  const opener = useRef<HTMLElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const date = (index: number) => selected && addDays(selected, index - day);
  const today = clock && getDateKey(clock);
  const month = selected?.toLocaleString(locale, { month: "long" });
  const weekLabel = t("phone.week", { number: week + 1 });
  const lesson = lessons.find(item => item.id === open);
  const maths = cards.raw("subjects")[0] as string;
  const physics = cards.raw("subjects")[3] as string;
  const tasks = [
    { id: "homework.first", subject: maths, day: "homework.day" },
    { id: "homework.second", subject: maths, day: "homework.day" },
    { id: "lab.first", subject: physics, day: "lab.day" },
  ] as const;

  function close() {
    setOpen(null);
    // Wait until React removes inert from the schedule behind the details.
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  function move(offset: number) {
    setDirection(Math.sign(offset));
    onMove(offset);
    setTouched(true);
    setOpen(null);
  }

  function swipe(event: TouchEvent, step: number) {
    const start = touch.current;
    cancelSwipe();
    if (!start || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 2)) {
      drag.jump(0);
      move(dx < 0 ? step : -step);
    }
  }
  function cancelSwipe() {
    touch.current = null;
    drag.set(0);
  }
  function followSwipe(event: TouchEvent) {
    if (!touch.current || reduce) return;
    if (event.touches.length !== 1) return cancelSwipe();
    const dx = event.touches[0].clientX - touch.current.x;
    const dy = event.touches[0].clientY - touch.current.y;
    if (Math.abs(dy) > Math.max(8, Math.abs(dx))) return cancelSwipe();
    // A little resistance at the edges keeps the class under the finger.
    drag.jump(58 * Math.tanh(dx / 88));
  }
  function beginSwipe(event: TouchEvent) {
    const first = event.touches[0];
    touch.current = event.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null;
  }

  const taskRow = (task: (typeof tasks)[number]) => (
    <button key={task.id} type="button" role="checkbox" aria-checked={done.includes(task.id)} className={styles.task} onClick={() => toggle(task.id)}>
      <i><Check size={15} weight="bold" aria-hidden="true" /></i>
      <span><b>{t(`examples.${task.id}`)}</b>{task.subject}</span>
      <small>{t(`examples.${task.day}`)}</small>
    </button>
  );

  return (
    <div role="group" aria-label={t("phone.label")} data-look={look} data-snow="12" className={styles.phone}
      style={{ "--accent": accent } as React.CSSProperties} onPointerDown={() => setTouched(true)}>
      <div aria-hidden="true" className={styles.status}><span>{clock && `${clock.getHours()}:${String(clock.getMinutes()).padStart(2, "0")}`}</span><i /><b /></div>
      <div className={styles.screen}>
        {tab === "schedule" && (
          <div inert={!!lesson}>
            <div className={styles.title}>
              {!automatic && selected ? (
                <button type="button" className={styles.reset} onClick={() => { setDirection(0); onReset(); }} aria-label={t("preview.resetDay")} title={t("preview.resetDay")}>
                  <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" /><span>{month}</span>
                </button>
              ) : <span>{month ? `${month} ${selected?.getFullYear()}` : t("preview.scheduleName")}</span>}
              <button type="button" className={styles.week} data-requires-script=""
                aria-label={t("phone.switchWeek", { current: weekLabel, next: 2 - week })}
                onClick={() => move(week ? -7 : 7)}>
                <span>{weekLabel}<ArrowsLeftRight size={15} weight="bold" aria-hidden="true" /></span>
              </button>
            </div>
            <div role="group" data-requires-script="" aria-label={t("phone.days")} className={styles.days}
              onTouchStart={beginSwipe} onTouchEnd={event => swipe(event, 7)} onTouchCancel={cancelSwipe}>
              <Selection index={day} className={styles.dayMarker} />
              {days.map((id, index) => {
                const value = date(index);
                return (
                  <button key={id} type="button" aria-pressed={index === day} data-hint={index === (day + 1) % 7 && !touched ? "" : undefined}
                    aria-label={value ? `${t(`preview.days.${id}`)} ${value.toLocaleDateString(locale, { dateStyle: "long" })}` : undefined}
                    aria-current={value && getDateKey(value) === today ? "date" : undefined}
                    data-lessons={value && cycleDay(value).entries.length ? "" : undefined}
                    onClick={() => move(index - day)}>
                    {t(`preview.days.${id}`)}
                    <b>{value?.getDate()}</b>
                  </button>
                );
              })}
            </div>
            <p className="sr-only" role="status">{weekLabel}, {selected?.toLocaleDateString(locale, { dateStyle: "full" }) ?? weekday}. {lessons.length
              ? lessons.map(item => `${item.subjectName}, ${item.timeStart}, ${item.displayRoom}`).join(". ")
              : t("phone.free")}</p>
            <motion.div onTouchStart={beginSwipe} onTouchMove={followSwipe} onTouchCancel={cancelSwipe} onTouchEnd={event => swipe(event, 1)}
              style={{ x: drag, "--entry": `${direction * 22}px` } as MotionStyle}
              key={`${week}-${day}`} data-direction={direction || undefined} className={styles.schedule}>
              {lessons.map((item, index) => (
                <div key={item.id}>
                  {index > 0 && (
                    <div className={styles.breakTime} data-active={breakEnd ? "" : undefined}>
                      {breakEnd ? <>
                        <Timer size={15} weight="bold" aria-hidden="true" />{t("preview.breakLabel")}
                        <BreakCountdown endMinute={breakEnd} />
                      </> : <><Coffee size={15} weight="duotone" aria-hidden="true" />{t("phone.break", { minutes: pause })}</>}
                    </div>
                  )}
                  <LessonCard lesson={item} className="mb-0" onClick={!clock ? undefined : card => {
                    opener.current = card;
                    setOpen(item.id);
                    setTouched(true);
                  }} />
                </div>
              ))}
              {!lessons.length && <p className={styles.empty}><Coffee size={38} weight="duotone" aria-hidden="true" />{t("phone.free")}</p>}
            </motion.div>
          </div>
        )}
        {tab === "tasks" && (
          <>
            <p className={styles.title}>{t("phone.tasks")}<span role="status" className={styles.progress}>
              {t("phone.progress", { done: done.length, total: tasks.length })}
            </span></p>
            <div className={styles.lessons}>{tasks.map(taskRow)}</div>
          </>
        )}
        {tab === "settings" && (
          <>
            <p className={styles.title}>{t("phone.settings")}</p>
            <div role="group" aria-label={t("phone.theme")} className={styles.looks}>
              {([["light", Sun], ["dark", Moon]] as const).map(([id, Icon]) => (
                <button key={id} type="button" data-look={id} aria-pressed={(look ?? theme) === id} onClick={() => setLook(id)}>
                  <Icon size={26} weight="duotone" aria-hidden="true" />{t(`phone.${id}`)}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t("phone.accent")} className={styles.accents}>
              {accents.map((color, index) => (
                <button key={color} type="button" aria-label={t.raw("phone.colors")[index]} aria-pressed={accent === color}
                  onClick={() => setAccent(color)}><i style={{ background: color }}><Check size={18} weight="bold" aria-hidden="true" /></i></button>
              ))}
            </div>
          </>
        )}
        <AnimatePresence initial={false}>
          {lesson && tab === "schedule" && (
            <ClassSheet key={lesson.id} name={lesson.subjectName} close={close}>
              <p className={styles.title}>{lesson.subjectName}
                <button type="button" autoFocus aria-label={t("phone.close")} onClick={close}><X size={18} weight="bold" aria-hidden="true" /></button>
              </p>
              <p className={styles.fact}><MapPin size={19} weight="duotone" aria-hidden="true" />{lesson.displayRoom}<span>{lesson.timeStart}–{lesson.timeEnd}</span></p>
              <p className={styles.fact}><User size={19} weight="duotone" aria-hidden="true" />{lesson.teacherName}</p>
              {tasks.filter(task => task.subject === lesson.subjectName).slice(0, 1).map(taskRow)}
            </ClassSheet>
          )}
        </AnimatePresence>
      </div>
      <div role="group" data-requires-script="" aria-label={t("phone.tabs")} className={styles.tabs}>
        <Selection index={tabs.findIndex(([id]) => id === tab)} className={styles.tabMarker} />
        {tabs.map(([id, Icon]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setOpen(null); setTouched(true); }}>
            <Icon size={23} weight={tab === id ? "fill" : "regular"} aria-hidden="true" />{t(`phone.${id}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
