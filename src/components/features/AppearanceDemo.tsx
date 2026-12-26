"use client";

import {
  Atom,
  BookOpen,
  Calculator,
  CaretLeft,
  CaretRight,
  Check,
  CodeBlock,
  Flask,
  Palette,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  DemoFrame,
  DemoTabs,
  type DemoRenderProps,
  LessonPreview,
  subjectColors,
} from "./DemoPrimitives";
import packs from "@/content/class-pictures.json";
import { fromHex, toHex } from "@/lib/demo-color";
import { AngleControl, ColorSpectrumPicker } from "./ColorSpectrumPicker";
import { Pattern, PatternEditor, PatternPresets, patterns, type Design } from "./PatternEditor";
import styles from "./features.module.css";

const subjectIcons = [
  { id: "calculator", Icon: Calculator },
  { id: "code", Icon: CodeBlock },
  { id: "flask", Icon: Flask },
  { id: "atom", Icon: Atom },
  { id: "book", Icon: BookOpen },
  { id: "palette", Icon: Palette },
] as const;

const presets = [
  { id: "pink", first: "#990000", second: "#ff0099" },
  { id: "blue", first: "#2b2fa4", second: "#0689d6" },
  { id: "teal", first: "#00514d", second: "#16b58c" },
  { id: "orange", first: "#9e2114", second: "#ef8412" },
  { id: "violet", first: "#422197", second: "#d245b4" },
] as const;

const pictures = packs.flatMap(pack => pack.pictures.map(id => ({ id, pack: pack.id, src: `/images/pictures/${id}.svg?v=1` })));
type Picture = (typeof pictures)[number];

function Picture({ src }: { src: string }) {
  return <Image src={src} alt="" fill unoptimized draggable={false} />;
}

const initialAppearance = {
  mode: "pattern" as "color" | "gradient" | "picture" | "pattern",
  pattern: patterns[0],
  color: fromHex("#3B82F6"),
  first: fromHex(presets[0].first),
  second: fromHex(presets[0].second),
  angle: 45,
  icon: "calculator",
  picture: "sakura",
};

export function AppearanceDemo({ render }: DemoRenderProps) {
  const t = useTranslations("Features.ui");
  const [draft, setDraft] = useState(initialAppearance);
  const [saved, setSaved] = useState(initialAppearance);
  const [didSave, setDidSave] = useState(false);
  const [hovered, setHovered] = useState<Picture>();
  const [stop, setStop] = useState<"first" | "second">("first");

  function update(patch: Partial<typeof draft>) {
    setDraft((value) => ({ ...value, ...patch }));
    setDidSave(false);
    setHovered(undefined);
  }
  const changePattern = (pattern: Design) => update({ pattern });
  const design = draft.mode === "pattern" ? draft.pattern : null;
  const active = draft.mode === "gradient" ? stop : "color";
  const selected = pictures.findIndex(({ id }) => id === draft.picture);
  const picture = hovered ?? pictures[selected];
  const near = (step: number) => pictures[(selected + step + pictures.length) % pictures.length];
  const start = toHex(draft.first);
  const end = toHex(draft.second);
  const color = toHex(draft.color);
  const Icon =
    subjectIcons.find((icon) => icon.id === draft.icon)?.Icon ?? Calculator;

  const preview = (
    <>
      <LessonPreview
        lesson={{
          icon: Icon,
          picture: draft.mode === "picture" ? picture.src : undefined,
          pattern: design ? { layer: <Pattern design={design} />, ink: toHex(design.ink) } : undefined,
          gradientColors: design ? [toHex(design.base), toHex(design.end)] : draft.mode === "gradient" ? [start, end] : [],
          subjectColor: color,
          gradientAngle: draft.angle + 90,
        }}
      />
      {design ? <PatternPresets value={design} onChange={changePattern} /> : draft.mode === "picture" ? (
        <div className={styles.pictureStep}>
          <button type="button" aria-label={t("previousPicture")} onClick={() => update({ picture: near(-1).id })}>
            <Picture src={near(-1).src} /><CaretLeft size={20} weight="bold" aria-hidden="true" />
          </button>
          <p aria-live="polite">
            <strong>{t(`pictures.${picture.id}`)}</strong>
            <span>{t(`picturePacks.${picture.pack}`)}</span>
          </p>
          <button type="button" aria-label={t("nextPicture")} onClick={() => update({ picture: near(1).id })}>
            <Picture src={near(1).src} /><CaretRight size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>
      ) : draft.mode === "gradient" ? (
        <div role="group" aria-label={t("gradient")} data-presets="" className={styles.presets}>
          {presets.map(({ id, first, second }) => (
            <button type="button" key={id} aria-label={t(`colors.${id}`)}
              aria-pressed={draft.mode === "gradient" && start === first && end === second}
              onClick={() => update({ mode: "gradient", first: fromHex(first), second: fromHex(second) })}>
              <span style={{ background: `linear-gradient(135deg, ${first}, ${second})` }}>
                <Check size={19} weight="bold" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div role="group" aria-label={t("color")} className={styles.presets}>
          {subjectColors.map(({ id, color: swatch }) => (
            <button key={id} type="button" aria-label={t(`colors.${id}`)} aria-pressed={color === swatch.toLowerCase()}
              onClick={() => update({ color: fromHex(swatch) })}>
              <span style={{ background: swatch }}><Check size={19} weight="bold" aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      )}
      {!design && draft.mode !== "picture" && <div className={styles.artIcons}>
        <p>{t("subjectIcon")}</p>
        <div
          className={styles.iconGrid}
          role="group"
          aria-label={t("chooseIcon")}
        >
          {subjectIcons.map(({ id, Icon: ItemIcon }) => (
            <button
              type="button"
              key={id}
              aria-label={t(`icons.${id}`)}
              aria-pressed={draft.icon === id}
              onClick={() => update({ icon: id })}
            >
              <ItemIcon size={24} />
            </button>
          ))}
        </div>
      </div>}
    </>
  );
  const editor = (
    <DemoFrame
      title={t("cardColor")}
      onReset={() => {
        setStop("first");
        setHovered(undefined);
        setDraft(initialAppearance);
        setSaved(initialAppearance);
        setDidSave(false);
      }}
      status={didSave ? t("saved") : undefined}
      action={
        <>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setHovered(undefined);
              setDraft(saved);
              setDidSave(false);
            }}
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => {
              setSaved(draft);
              setDidSave(true);
            }}
          >
            {didSave && <Check size={18} />}
            {t(didSave ? "saved" : "save")}
          </button>
        </>
      }
    >
      <div className={styles.gradientControls}>
        <DemoTabs
          label={t("cardColor")}
          options={[
            { id: "color", label: t("color") },
            { id: "gradient", label: t("gradient") },
            { id: "picture", label: t("picture") },
            { id: "pattern", label: t("pattern") },
          ]}
          value={draft.mode}
          onChange={(mode) => update({ mode })}
        />
        {draft.mode === "gradient" && (
          <div role="group" aria-label={t("gradientSettings")} className={styles.stops}>
            {(["first", "second"] as const).map((key) => (
              <button type="button" key={key} aria-pressed={key === stop} onClick={() => setStop(key)}>
                <span style={{ background: key === "first" ? start : end }} />
                {t(key === "first" ? "firstColor" : "secondColor")}
              </button>
            ))}
          </div>
        )}
        {design ? <PatternEditor value={design} onChange={changePattern} /> : draft.mode === "picture" ? packs.map(pack => (
          <div key={pack.id} role="group" aria-label={t(`picturePacks.${pack.id}`)} className={styles.picturePack}>
            <p aria-hidden="true">{t(`picturePacks.${pack.id}`)}{pack.premium && <span>{t("orbitOnly")}</span>}</p>
            <div data-count={pack.pictures.length} onPointerLeave={() => setHovered(undefined)}>
              {pictures.filter(item => item.pack === pack.id).map(item => (
                <button type="button" key={item.id} aria-pressed={draft.picture === item.id}
                  aria-label={t(`pictures.${item.id}`) + (pack.premium ? ` · ${t("orbitOnly")}` : "")}
                  onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(item); }}
                  onClick={() => update({ picture: item.id })}>
                  <Picture src={item.src} />
                  <Check size={15} weight="bold" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )) : <ColorSpectrumPicker key={active} value={draft[active]}
          preview={draft.mode === "gradient" ? `linear-gradient(${draft.angle + 90}deg, ${start}, ${end})` : color}
          label={t(active === "color" ? "color" : active === "first" ? "firstColor" : "secondColor")}
          onChange={next => update({ [active]: next })} />}
        {draft.mode === "gradient" && (
          <AngleControl value={draft.angle} onChange={angle => update({ angle })} />
        )}
      </div>
    </DemoFrame>
  );
  return render({ editor, preview });
}
