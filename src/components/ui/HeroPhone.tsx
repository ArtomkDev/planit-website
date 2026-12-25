"use client";

import { CalendarDots, Check, CheckSquare, Coffee, GearSix, MapPin, Moon, Sun, User, X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useRef, useState, useSyncExternalStore } from "react";
import { LessonCard } from "./LessonCard";
import styles from "./HeroPhone.module.css";

const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const tabs = [["schedule", CalendarDots], ["tasks", CheckSquare], ["settings", GearSix]] as const;
const accents = ["#2563eb", "#c2256b", "#15803d", "#7c3aed"];

// [subject, type, teacher, slot, room]. Monday repeats the sheet next to the phone.
type Entry = readonly [subject: number, type: number, teacher: number, slot: 0 | 1 | 2, room: string];
const slots = [["09:00", "10:30"], ["10:40", "12:10"], ["12:20", "13:50"]] as const;
export const week: readonly (readonly Entry[])[] = [
  [[0, 0, 0, 0, "204"], [2, 1, 1, 1, "305"]],
  [[1, 2, 2, 0, "118"], [6, 1, 6, 1, "210"]],
  [[3, 0, 3, 0, "112"], [4, 2, 4, 1, "208"]],
  [[10, 0, 10, 1, "301"], [1, 0, 2, 2, "118"]],
  [[5, 0, 5, 1, "204"], [0, 1, 0, 2, "112"]],
  [], [],
];
export const slotTime = (slot: Entry[3]) => ({ timeStart: slots[slot][0], timeEnd: slots[slot][1] });

const subscribe = () => () => {};
const getMonday = () => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  // At the weekend the next study week is the useful one.
  date.setDate(date.getDate() - (date.getDay() + 6) % 7 + (date.getDay() % 6 ? 0 : 7));
  return date.getTime();
};

export function HeroPhone() {
  const t = useTranslations("Hero");
  const cards = useTranslations("DecorativeCards");
  const [day, setDay] = useState(0);
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("schedule");
  const [open, setOpen] = useState<number | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [look, setLook] = useState<"light" | "dark">();
  const [accent, setAccent] = useState(accents[0]);
  const [touched, setTouched] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const monday = useSyncExternalStore(subscribe, getMonday, () => null);

  const lessons = week[day].map(([subject, type, teacher, slot, room]) => ({
    id: `hero-${day}-${slot}`,
    subjectIndex: subject,
    subjectName: cards.raw("subjects")[subject] as string,
    displayType: cards.raw("types")[type] as string,
    teacherName: cards.raw("teachers")[teacher] as string,
    displayRoom: room,
    ...slotTime(slot),
  }));
  const lesson = open === null ? undefined : lessons[open];
  const maths = cards.raw("subjects")[0] as string;
  const physics = cards.raw("subjects")[3] as string;
  const tasks = [
    { id: "homework.first", subject: maths, day: "homework.day" },
    { id: "homework.second", subject: maths, day: "homework.day" },
    { id: "lab.first", subject: physics, day: "lab.day" },
  ] as const;

  function toggle(id: string) {
    setDone(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }
  function close() {
    setOpen(null);
    opener.current?.focus({ preventScroll: true });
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
      <div aria-hidden="true" className={styles.status}><span>8:50</span><i /><b /></div>
      <div className={styles.screen}>
        {tab === "schedule" && (
          <>
            <p className={styles.title}>{t("preview.scheduleName")}<span>{t("phone.week")}</span></p>
            <div role="group" aria-label={t("phone.days")} className={styles.days}>
              {days.map((id, index) => (
                <button key={id} type="button" aria-pressed={index === day} data-hint={index === 1 && !touched ? "" : undefined}
                  onClick={() => { setDay(index); setOpen(null); setTouched(true); }}>
                  {t(`preview.days.${id}`)}
                  <b>{monday && new Date(monday + index * 864e5).getDate()}</b>
                </button>
              ))}
            </div>
            <div key={day} data-first={touched ? undefined : ""} className={styles.lessons}>
              {lessons.map((item, index) => (
                <div key={item.id}>
                  <LessonCard lesson={item} className="mb-0" onClick={() => {
                    opener.current = document.activeElement as HTMLElement;
                    setOpen(index);
                    setTouched(true);
                  }} />
                </div>
              ))}
              {!lessons.length && <p className={styles.empty}><Coffee size={38} weight="duotone" aria-hidden="true" />{t("phone.free")}</p>}
            </div>
          </>
        )}
        {tab === "tasks" && (
          <>
            <p className={styles.title}>{t("phone.tasks")}</p>
            <div className={styles.lessons}>{tasks.map(taskRow)}</div>
          </>
        )}
        {tab === "settings" && (
          <>
            <p className={styles.title}>{t("phone.settings")}</p>
            <div role="group" aria-label={t("phone.theme")} className={styles.looks}>
              {([["light", Sun], ["dark", Moon]] as const).map(([id, Icon]) => (
                <button key={id} type="button" data-look={id} aria-pressed={look === id} onClick={() => setLook(id)}>
                  <Icon size={26} weight="duotone" aria-hidden="true" />{t(`phone.${id}`)}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t("phone.accent")} className={styles.accents}>
              {accents.map((color, index) => (
                <button key={color} type="button" aria-label={`${t("phone.accent")} ${index + 1}`} aria-pressed={accent === color}
                  onClick={() => setAccent(color)}><i style={{ background: color }}><Check size={18} weight="bold" aria-hidden="true" /></i></button>
              ))}
            </div>
          </>
        )}
        {lesson && tab === "schedule" && (
          <div className={styles.sheet} onKeyDown={event => { if (event.key === "Escape") close(); }}>
            <button type="button" tabIndex={-1} aria-hidden="true" className={styles.backdrop} onClick={close} />
            <div role="group" aria-label={lesson.subjectName}>
              <p className={styles.title}>{lesson.subjectName}
                <button type="button" autoFocus aria-label={t("phone.close")} onClick={close}><X size={18} weight="bold" aria-hidden="true" /></button>
              </p>
              <p className={styles.fact}><MapPin size={19} weight="duotone" aria-hidden="true" />{lesson.displayRoom}<span>{lesson.timeStart}–{lesson.timeEnd}</span></p>
              <p className={styles.fact}><User size={19} weight="duotone" aria-hidden="true" />{lesson.teacherName}</p>
              {tasks.filter(task => task.subject === lesson.subjectName).slice(0, 1).map(taskRow)}
            </div>
          </div>
        )}
      </div>
      <div role="group" aria-label={t("phone.tabs")} className={styles.tabs}>
        {tabs.map(([id, Icon]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setOpen(null); setTouched(true); }}>
            <Icon size={23} weight={tab === id ? "fill" : "regular"} aria-hidden="true" />{t(`phone.${id}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
