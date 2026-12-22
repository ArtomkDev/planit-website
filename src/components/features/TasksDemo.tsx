"use client";

import {
  Atom,
  ArrowRight,
  ChatText,
  Swap,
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
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SubjectPattern } from "@/components/ui/SubjectPattern";
import { ASSISTANT_URL } from "@/lib/site";
import { type DemoRenderProps, ChoiceList, DemoFrame, SettingsGroup } from "./DemoPrimitives";
import styles from "./features.module.css";

type DemoTask = {
  id: number;
  source?: "homework" | "lab";
  subject: string;
  text: string;
  schedule: "main" | "exams";
  completed: boolean;
  time: string;
};
const taskAppearance: Record<
  string,
  { colors: string; Icon: typeof Calculator }
> = {
  math: {
    colors: "linear-gradient(125deg, #a7194b, #ef4444)",
    Icon: Calculator,
  },
  informatics: {
    colors: "linear-gradient(125deg, #1e40af, #0891b2)",
    Icon: CodeBlock,
  },
  physics: { colors: "linear-gradient(125deg, #b91c1c, #ea580c)", Icon: Atom },
};

export function TasksDemo({ render }: DemoRenderProps) {
  const t = useTranslations("Features.ui");
  const hero = useTranslations("Hero");
  const examples = useTranslations("Hero.examples");
  const [example, setExample] = useState<"homework" | "lab">("homework");
  function initialTasks(): DemoTask[] {
    const samples = (["homework", "lab"] as const).flatMap((source, index) =>
      (["first", "second"] as const).map((key, part): DemoTask => ({
        id: index * 2 + part + 1,
        source,
        subject: source === "homework" ? "math" : "physics",
        text: examples(`${source}.${key}`),
        schedule: "main",
        completed: false,
        time: source === "homework" ? "09:00 – 10:30" : "12:20 – 13:50",
      })));
    return [...samples, {
      id: 5, subject: "math", text: t("examTask"), schedule: "exams", completed: false, time: "09:00 – 10:30",
    }];
  }
  const [tasks, setTasks] = useState(initialTasks);
  const [schedule, setSchedule] = useState<"main" | "exams">("main");
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<DemoTask | null>(null);
  const [status, setStatus] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const taskText = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const field = taskText.current;
    if (!field || CSS.supports("field-sizing", "content")) return;
    // Keep the whole draft in the page flow in browsers without field-sizing.
    const resize = () => {
      field.style.height = "auto";
      field.style.height = field.scrollHeight + field.offsetHeight - field.clientHeight + "px";
    };
    resize();
    field.addEventListener("input", resize);
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth === width) return;
      width = field.clientWidth;
      resize();
    });
    observer.observe(field);
    return () => {
      observer.disconnect();
      field.removeEventListener("input", resize);
    };
  }, [editing?.id]);
  const returnToTask = useRef<number | null>(null);
  useEffect(() => {
    if (editing || returnToTask.current === null) return;
    const row = list.current?.querySelector<HTMLButtonElement>(`[data-edit-task="${returnToTask.current}"]`);
    (row ?? addButton.current)?.focus();
    returnToTask.current = null;
  }, [editing]);
  function closeEditor() {
    returnToTask.current = editing?.id ?? null;
    setEditing(null);
  }
  const visibleTasks = tasks.filter((task) => task.schedule === schedule && (!task.source || task.source === example));
  const pending = visibleTasks.filter((task) => !task.completed).length;
  function reset() {
    setTasks(initialTasks());
    setExample("homework");
    setSchedule("main");
    setEditing(null);
    setFilterOpen(false);
    setStatus("");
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

  function day(task: DemoTask) {
    return task.source ? examples(`${task.source}.day`) : t("tuesday");
  }
  const preview = (
    <div data-demo="assistant" className={styles.message}>
      <div className={styles.sender}>
        {examples("groupChat")}
        <button type="button" className={`planit-press ${styles.another}`} data-requires-script="" disabled={!!editing}
          onClick={() => {
            setExample(example === "homework" ? "lab" : "homework");
            setSchedule("main");
            setStatus("");
            setFilterOpen(false);
          }}>
          <Swap size={18} weight="bold" aria-hidden="true" />{examples("another")}
        </button>
      </div>
      <p aria-live="polite" aria-atomic="true">
        {examples.rich(`${example}.request`, {
          date: chunks => <mark>{chunks}</mark>,
          task: chunks => <strong>{chunks}</strong>,
        })}
      </p>
    </div>
  );
  const action = (
    <>
      <p className={styles.requirements}>{hero("assistant.note")}</p>
      <a href={ASSISTANT_URL} className="planit-press">
        <ChatText size={18} weight="fill" aria-hidden="true" />{hero("tryAssistant")}<ArrowRight size={16} aria-hidden="true" />
      </a>
    </>
  );
  const editor = (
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
              <Check size={18} />
              {t("save")}
            </button>
          </>
        ) : (
          <button
            type="button"
            className={styles.primaryButton}
            ref={addButton}
            onClick={() => {
              setEditing({
                id: Math.max(...tasks.map((task) => task.id), 0) + 1,
                subject: "math",
                text: "",
                schedule,
                completed: false,
                time: "09:00 – 10:30",
              });
              setFilterOpen(false);
              setStatus("");
            }}
          >
            <Plus size={19} />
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
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    subject: event.target.value,
                    time:
                      event.target.value === "math"
                        ? "09:00 – 10:30"
                        : event.target.value === "informatics"
                          ? "10:40 – 12:10"
                          : "12:20 – 13:50",
                  })
                }
              >
                {["math", "informatics", "physics"].map((subject) => (
                  <option key={subject} value={subject}>
                    {t(subject)}
                  </option>
                ))}
              </select>
            </label>
            <p className={`${styles.help} ${styles.expanded}`}>
              <Clock size={14} className="inline mr-1" />
              {day(editing)} · {editing.time}
            </p>
          </SettingsGroup>
          <SettingsGroup title={t("taskText")}>
            <label className={styles.expanded}>
              <span className={styles.status}>{t("taskText")}</span>
              <textarea
                ref={taskText}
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
              ref={filterButton}
              className={styles.filterButton}
              onKeyDown={event => { if (event.key === "Escape") setFilterOpen(false); }}
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              <CalendarDots size={18} />
              <span>{t(schedule === "main" ? "mySchedule" : "examSchedule")}</span>
              <CaretDown size={13} />
            </button>
          </div>
          {filterOpen && (
            <div onKeyDown={event => {
              if (event.key === "Escape") {
                setFilterOpen(false);
                filterButton.current?.focus();
              }
            }}>
              <ChoiceList
                label={t("scheduleFilter")}
                options={[t("mySchedule"), t("examSchedule")]}
                value={t(schedule === "main" ? "mySchedule" : "examSchedule")}
                onChange={(value) => {
                  setSchedule(value === t("mySchedule") ? "main" : "exams");
                  setFilterOpen(false);
                  setStatus("");
                  filterButton.current?.focus();
                }}
              />
            </div>
          )}
          <div ref={list} className={styles.taskList}>
            {visibleTasks.map((task) => {
              const { Icon, colors } = taskAppearance[task.subject];
              return (
                <div
                  key={task.id}
                  className={`${styles.taskCard} ${task.completed ? styles.taskCompleted : ""}`}
                  style={{ background: colors }}
                >
                  {!task.completed && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/20" />
                  )}
                  {!task.completed && (
                    <SubjectPattern icon={Icon} className={styles.taskPattern} />
                  )}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`${t("completeTask")}: ${task.text}`}
                    className={styles.taskCheckbox}
                    onClick={() => {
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
                    {task.completed && <Check size={18} weight="bold" />}
                  </button>
                  <div className={styles.taskCopy}>
                    <h5>{t(task.subject)}</h5>
                    <p>{task.text}</p>
                    {!task.completed && (
                      <span className={styles.taskMeta}>
                        <Clock size={12} />
                        {day(task)} · {task.time}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    data-edit-task={task.id}
                    className={styles.taskEdit}
                    aria-label={`${t("edit")}: ${t(task.subject)} — ${task.text}`}
                    title={t("edit")}
                    onClick={() => {
                      setEditing({ ...task });
                      setStatus("");
                    }}
                  >
                    <PencilSimple size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </DemoFrame>
  );
  return render({ preview, editor, action });
}
