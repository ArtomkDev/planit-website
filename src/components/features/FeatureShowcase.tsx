"use client";

import { ArrowUpRight, BookOpen, ChatText, Clock, Palette } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { OrbitBrandLogo } from "@/components/ui/BrandIcons";
import { OrbitChat } from "@/components/ui/OrbitChat";
import { PixelDisplay } from "@/components/ui/PixelDisplay";
import { AccentRule } from "@/components/ui/AccentRule";
import { LessonEditorDemo } from "./LessonEditorDemo";
import { AppearanceDemo } from "./AppearanceDemo";
import { TasksDemo } from "./TasksDemo";
import { ScheduleSettingsDemo } from "./ScheduleSettingsDemo";
import { APP_URL } from "@/lib/site";
import styles from "./features.module.css";

const features = [
  { id: "tasks", alias: "assistant", Icon: ChatText, Demo: TasksDemo },
  { id: "orbit" },
  { id: "schedule", alias: "week", Icon: Clock, Demo: ScheduleSettingsDemo },
  { id: "appearance", alias: undefined, Icon: Palette, Demo: AppearanceDemo },
  { id: "lesson", alias: undefined, Icon: BookOpen, Demo: LessonEditorDemo },
] as const;

export function FeatureShowcase({ replies }: { replies: { free: string; orbit: string } }) {
  const t = useTranslations("Features");
  const appearance = useRef<HTMLDivElement>(null);

  return (
    <section id="features" aria-labelledby="features-title" className={styles.section}>
      <div className={styles.intro}>
        <h2 id="features-title" tabIndex={-1} className={styles.eyebrow}><AccentRule />{t("badge")}</h2>
        <nav aria-label={t("jump")} className={styles.choicesNav}>
          {features.map(feature => feature.id === "orbit"
            ? <a key={feature.id} href="#orbit-plan"><OrbitBrandLogo />{t("orbit")}</a>
            : <a key={feature.id} href={`#feature-${feature.id}`}><feature.Icon weight="duotone" aria-hidden="true" />{t(`${feature.id}.label`)}</a>
          )}
        </nav>
      </div>
      <noscript><p className="pb-4 text-site-muted">{t("noScript")}</p></noscript>
      {features.map(feature => {
        if (feature.id === "orbit") return <OrbitChat key={feature.id} replies={replies} />;
        const { id, alias, Icon, Demo } = feature;
        return (
          <article key={id} id={`feature-${id}`} data-feature={id} tabIndex={-1}
            aria-labelledby={`feature-${id}-title`} className={styles.feature}>
            {alias && <span id={alias} className={styles.anchor} aria-hidden="true" />}
            <Demo render={({ editor, preview, action }) => (
              <>
                <div className={styles.copy}>
                  <h3 id={`feature-${id}-title`} className={styles.headline}>
                    {t(`${id}.title`)}
                  </h3>
                  <p className={styles.tryHint}>
                    <Icon size={20} weight="duotone" aria-hidden="true" />{t(`${id}.hint`)}
                  </p>
                  {preview && (
                    <div className={styles.livePreview} role="group"
                      aria-label={id === "tasks" || id === "schedule" ? t(`${id}.label`) : t("ui.cardPreview")}>
                      {preview}
                    </div>
                  )}
                </div>
                <div className={styles.stage}>
                  {id === "appearance" && (
                    <div className={styles.pixelBackdrop} aria-hidden="true">
                      <PixelDisplay variant="feature" tornEdge="left" anchorRef={appearance} />
                    </div>
                  )}
                  <div ref={id === "appearance" ? appearance : undefined} className={styles.demoReveal}>{editor}</div>
                </div>
                {action && <div className={styles.demoAction}>{action}</div>}
              </>
            )} />
          </article>
        );
      })}
      <a className={styles.openApp} href={APP_URL}>
        {t("openApp")}<ArrowUpRight size={20} aria-hidden="true" />
      </a>
    </section>
  );
}
