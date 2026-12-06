"use client";

import {
  Atom,
  Calculator,
  CalendarDots,
  CaretDown,
  Check,
  Clock,
  CodeBlock,
  PencilSimple,
  Plus,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { ChoiceList, DemoFrame, SettingsGroup } from "./DemoPrimitives";
import styles from "./features.module.css";

const taskSubjects = ["math", "informatics", "physics"] as const;

type DemoTask = {
  id: number;
  subject: (typeof taskSubjects)[number];
  text: string;
  schedule: "main" | "exams";
  completed: boolean;
  time: string;
};
const initialTasks: DemoTask[] = [
  {
    id: 1,
    subject: "math",
    text: "mathTask",
    schedule: "main",
    completed: false,
    time: "09:00 – 10:30",
  },
  {
    id: 2,
    subject: "informatics",
    text: "codeTask",
    schedule: "main",
    completed: false,
    time: "10:40 – 12:10",
  },
  {
    id: 3,
    subject: "physics",
    text: "physicsTask",
    schedule: "main",
    completed: true,
    time: "12:20 – 13:50",
  },
  {
    id: 4,
    subject: "math",
    text: "examTask",
    schedule: "exams",
    completed: false,
    time: "09:00 – 10:30",
  },
];
const taskAppearance: Record<
  DemoTask["subject"],
  { colors: string; time: string; Icon: typeof Calculator }
> = {
  math: {
    colors: "linear-gradient(125deg, #a7194b, #ef4444)",
    time: "09:00 – 10:30",
    Icon: Calculator,
  },
  informatics: {
    colors: "linear-gradient(125deg, #1e40af, #0891b2)",
    time: "10:40 – 12:10",
    Icon: CodeBlock,
  },
  physics: {
    colors: "linear-gradient(125deg, #b91c1c, #ea580c)",
    time: "12:20 – 13:50",
    Icon: Atom,
  },
};

function TaskPattern({ Icon }: { Icon: typeof Calculator }) {
  const patternId = useId();
  // Tile two 38px checkerboard cells across the whole card, even as it grows.
  return (
    <svg className={styles.taskPattern} aria-hidden="true">
      <defs>
        <pattern
          id={patternId}
          x="-20"
          y="-20"
          width="76"
          height="76"
          patternUnits="userSpaceOnUse"
        >
          <Icon x={10} y={10} size={18} transform="rotate(-12 19 19)" />
          <Icon x={48} y={48} size={18} transform="rotate(-12 57 57)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

export function TasksDemo() {
  const t = useTranslations("Features.ui");
  const [tasks, setTasks] = useState(() =>
    initialTasks.map((task) => ({ ...task, text: t(task.text) })),
  );
  const [schedule, setSchedule] = useState<"main" | "exams">("main");
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<DemoTask | null>(null);
  const [status, setStatus] = useState("");
  const [bursts, setBursts] = useState<ReadonlyMap<number, number>>(() => new Map());
  const burstTimers = useRef(new Map<number, number>());
  const burstRun = useRef(0);
  const addButton = useRef<HTMLButtonElement>(null);
  const restoreAddFocus = useRef(false);
  const visibleTasks = tasks.filter((task) => task.schedule === schedule);
  const pending = visibleTasks.filter((task) => !task.completed).length;

  useEffect(() => {
    if (!editing && restoreAddFocus.current) {
      restoreAddFocus.current = false;
      addButton.current?.focus();
    }
  }, [editing]);

  useEffect(() => {
    const timers = burstTimers.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function clearBurst(id: number) {
    window.clearTimeout(burstTimers.current.get(id));
    burstTimers.current.delete(id);
    setBursts((current) => {
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  }

  function playBurst(id: number) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearTimeout(burstTimers.current.get(id));
    const run = ++burstRun.current;
    setBursts((current) => new Map(current).set(id, run));
    burstTimers.current.set(id, window.setTimeout(() => clearBurst(id), 550));
  }

  function reset() {
    burstTimers.current.forEach((timer) => window.clearTimeout(timer));
    burstTimers.current.clear();
    setBursts(new Map());
    setTasks(initialTasks.map((task) => ({ ...task, text: t(task.text) })));
    setSchedule("main");
    setEditing(null);
    setFilterOpen(false);
    setStatus(t("resetDone"));
  }
  function closeEditor() {
    restoreAddFocus.current = true;
    setEditing(null);
  }
  function saveTask() {
    if (!editing?.text.trim()) return;
    const task = { ...editing, text: editing.text.trim() };
    setTasks((current) =>
      current.some((value) => value.id === task.id)
        ? current.map((value) => (value.id === task.id ? task : value))
        : [...current, task],
    );
    closeEditor();
    setStatus(t("saved"));
  }

  return (
    <DemoFrame
      title={t(
        editing
          ? tasks.some((task) => task.id === editing.id)
            ? "taskEditor"
            : "newTask"
          : "tasks",
      )}
      onReset={reset}
      status={status}
      action={
        editing ? (
          <>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={closeEditor}
            >
              {t("cancel")}
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              disabled={!editing.text.trim()}
              onClick={saveTask}
            >
              <Check size={18} aria-hidden="true" />
              {t("save")}
            </button>
          </>
        ) : (
          <button
            ref={addButton}
            type="button"
            className={styles.primaryButton}
            onClick={() => {
              setEditing({
                id: Math.max(...tasks.map((task) => task.id), 0) + 1,
                subject: "math",
                text: "",
                schedule,
                completed: false,
                time: taskAppearance.math.time,
              });
              setFilterOpen(false);
              setStatus("");
            }}
          >
            <Plus size={19} aria-hidden="true" />
            {t("addTask")}
          </button>
        )
      }
    >
      {editing ? (
        <div className={styles.taskEditor}>
          <SettingsGroup title={t("linkedLesson")}>
            <label className={styles.field}>
              {t("subject")}
              <select
                className={styles.input}
                value={editing.subject}
                onChange={(event) => {
                  const subject = taskSubjects.find((value) => value === event.target.value);
                  if (subject) {
                    setEditing({ ...editing, subject, time: taskAppearance[subject].time });
                  }
                }}
              >
                {taskSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {t(subject)}
                  </option>
                ))}
              </select>
            </label>
            <p className={`${styles.help} ${styles.expanded}`}>
              <Clock size={14} className="inline mr-1" aria-hidden="true" />
              {t("tuesday")} · {editing.time}
            </p>
          </SettingsGroup>
          <SettingsGroup title={t("taskText")}>
            <label className={styles.expanded}>
              <span className={styles.status}>{t("taskText")}</span>
              <textarea
                className={styles.input}
                autoFocus
                value={editing.text}
                maxLength={1000}
                placeholder={t("taskPlaceholder")}
                onChange={(event) =>
                  setEditing({ ...editing, text: event.target.value })
                }
              />
            </label>
          </SettingsGroup>
          <label className={styles.taskCompletion}>
            {t("taskCompletedLabel")}
            <input
              type="checkbox"
              checked={editing.completed}
              onChange={(event) => setEditing({ ...editing, completed: event.target.checked })}
            />
          </label>
          <p className={styles.help}>{t("taskLessonHint")}</p>
        </div>
      ) : (
        <>
          <div className={styles.taskHeader}>
            <div>
              <p>{t("pendingTasks", { count: pending })}</p>
            </div>
            <button
              type="button"
              className={styles.filterButton}
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              <CalendarDots size={18} aria-hidden="true" />
              <span>{t(schedule === "main" ? "mySchedule" : "examSchedule")}</span>
              <CaretDown size={13} aria-hidden="true" />
            </button>
          </div>
          {filterOpen && (
            <ChoiceList
              label={t("scheduleFilter")}
              options={[t("mySchedule"), t("examSchedule")]}
              value={t(schedule === "main" ? "mySchedule" : "examSchedule")}
              onChange={(value) => {
                setSchedule(value === t("mySchedule") ? "main" : "exams");
                setFilterOpen(false);
              }}
            />
          )}
          <div className={styles.taskList}>
            {visibleTasks.map((task) => {
              const { Icon, colors } = taskAppearance[task.subject];
              const burst = bursts.get(task.id);
              return (
                <div
                  key={task.id}
                  className={`${styles.taskCard} ${task.completed ? styles.taskCompleted : ""}`}
                  style={task.completed ? undefined : { background: colors }}
                >
                  {!task.completed && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/20" />
                  )}
                  {!task.completed && <TaskPattern Icon={Icon} />}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`${t("completeTask")}: ${task.text}`}
                    className={styles.taskCheckbox}
                    onClick={() => {
                      if (task.completed) {
                        if (burst !== undefined) clearBurst(task.id);
                      } else {
                        playBurst(task.id);
                      }
                      setTasks((current) =>
                        current.map((value) =>
                          value.id === task.id
                            ? { ...value, completed: !value.completed }
                            : value,
                        ),
                      );
                      setStatus(
                        t(task.completed ? "taskRestored" : "taskCompleted"),
                      );
                    }}
                  >
                    {task.completed && <Check size={18} weight="bold" aria-hidden="true" />}
                    {burst !== undefined && (
                      <span key={burst} className={styles.taskBurst} aria-hidden="true">
                        {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
                      </span>
                    )}
                  </button>
                  <div className={styles.taskCopy}>
                    <h5>{t(task.subject)}</h5>
                    {!task.completed && (
                      <>
                        <p>{task.text}</p>
                        <span className={styles.taskMeta}>
                          <Clock size={12} aria-hidden="true" />
                          {t("tuesday")} · {task.time}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className={styles.taskEdit}
                    aria-label={`${t("edit")}: ${t(task.subject)} — ${task.text}`}
                    title={t("edit")}
                    onClick={() => {
                      setFilterOpen(false);
                      setEditing({ ...task });
                      setStatus("");
                    }}
                  >
                    <PencilSimple size={18} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </DemoFrame>
  );
}
