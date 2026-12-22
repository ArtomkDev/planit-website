import type { ReactNode } from "react";

type Props = { id?: string; titleId: string; sketch?: ReactNode; children: ReactNode };

export function GuideStep({ id, titleId, sketch, children }: Props) {
  return (
    <section id={id} aria-labelledby={titleId}
      className={`guide-step mt-5 grid items-center gap-6 rounded-3xl border border-site-border bg-site-surface p-5 sm:p-7 ${sketch ? "md:grid-cols-[minmax(0,1fr)_250px] md:gap-8" : ""}`}>
      <div>{children}</div>
      {sketch}
    </section>
  );
}
