"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Task = "homework.first" | "homework.second" | "lab.first";
type Completion = { done: Task[]; toggle: (id: Task) => void };
const ExampleTasks = createContext<Completion | null>(null);

// The phone and the physics question show the same example. Nothing is saved.
export function ExampleTasksProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState<Task[]>([]);
  function toggle(id: Task) {
    setDone(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }
  return <ExampleTasks.Provider value={{ done, toggle }}>{children}</ExampleTasks.Provider>;
}

export function useExampleTasks() {
  const tasks = useContext(ExampleTasks);
  if (!tasks) throw new Error("Missing ExampleTasksProvider");
  return tasks;
}

export function PhysicsTask({ children, className }: { children: ReactNode; className: string }) {
  const { done, toggle } = useExampleTasks();
  return (
    <label className={className}>
      <input type="checkbox" checked={done.includes("lab.first")} onChange={() => toggle("lab.first")} />
      {children}
    </label>
  );
}
