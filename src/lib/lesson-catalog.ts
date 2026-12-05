import {
  BookOpen,
  Brain,
  ChartBar,
  Coins,
  Dna,
  Heartbeat,
  Leaf,
  Lightbulb,
  MusicNotes,
  PaintBrush,
  PencilRuler,
  PenNib,
  Scales,
  Scroll,
  Translate,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

// Visual identity of every decorative lesson card on the site. Text for each
// id lives in DecorativeCards.hero / DecorativeCards.accents in every locale.
// Hero subjects and accent subjects never overlap, and none of them repeats
// the subjects or teachers used by the interactive Features demos, so no two
// cards on a page show the same class.
//
// Every gradient keeps white text readable on its own (getReadableCardStyle
// needs almost no dark scrim), so the two colors stay visible. Light hues such
// as yellow would flip the card to dark text or a heavy scrim; keep each stop
// at or below the lightness that still gives white text 4.6:1.

export interface LessonVisual {
  icon: Icon;
  gradientColors: readonly [string, string];
}

export interface HeroLessonText {
  subject: string;
  teacher: string;
  sessions: { type: string; room: string }[];
}

export interface AccentLessonText {
  subject: string;
  teacher: string;
  type: string;
  room: string;
}

// One student's week in the Hero schedule: general courses any major takes.
export const heroLessons = [
  {
    id: "writing",
    icon: PenNib,
    gradientColors: ["hsl(230 60% 38%)", "hsl(262 62% 58%)"],
  },
  {
    id: "language",
    icon: Translate,
    gradientColors: ["hsl(186 80% 24%)", "hsl(150 60% 32%)"],
  },
  {
    id: "philosophy",
    icon: Lightbulb,
    gradientColors: ["hsl(272 50% 36%)", "hsl(308 50% 48%)"],
  },
  {
    id: "statistics",
    icon: ChartBar,
    gradientColors: ["hsl(222 78% 38%)", "hsl(198 82% 35%)"],
  },
  {
    id: "psychology",
    icon: Brain,
    gradientColors: ["hsl(322 62% 38%)", "hsl(358 72% 52%)"],
  },
  {
    id: "history",
    icon: Scroll,
    gradientColors: ["hsl(10 64% 32%)", "hsl(30 78% 39%)"],
  },
] as const satisfies readonly (LessonVisual & { id: string })[];

export type HeroLessonId = (typeof heroLessons)[number]["id"];

// Floating accent cards: one class from a different department per card.
export const accentLessons = {
  cellBiology: {
    icon: Dna,
    gradientColors: ["hsl(132 54% 24%)", "hsl(86 58% 30%)"],
    time: ["08:30", "10:00"],
  },
  contractLaw: {
    icon: Scales,
    gradientColors: ["hsl(228 28% 28%)", "hsl(200 32% 44%)"],
    time: ["10:10", "11:40"],
  },
  literature: {
    icon: BookOpen,
    gradientColors: ["hsl(16 40% 24%)", "hsl(34 44% 36%)"],
    time: ["11:50", "13:20"],
  },
  microeconomics: {
    icon: Coins,
    gradientColors: ["hsl(22 82% 32%)", "hsl(42 88% 32%)"],
    time: ["13:40", "15:10"],
  },
  anatomy: {
    icon: Heartbeat,
    gradientColors: ["hsl(350 66% 36%)", "hsl(14 76% 44%)"],
    time: ["15:20", "16:50"],
  },
  engineeringDrawing: {
    icon: PencilRuler,
    gradientColors: ["hsl(232 66% 36%)", "hsl(204 78% 41%)"],
    time: ["09:00", "10:30"],
  },
  musicTheory: {
    icon: MusicNotes,
    gradientColors: ["hsl(252 56% 40%)", "hsl(292 54% 52%)"],
    time: ["17:00", "18:30"],
  },
  graphicDesign: {
    icon: PaintBrush,
    gradientColors: ["hsl(296 60% 36%)", "hsl(16 82% 44%)"],
    time: ["14:00", "16:00"],
  },
  sociology: {
    icon: UsersThree,
    gradientColors: ["hsl(316 56% 36%)", "hsl(344 66% 50%)"],
    time: ["12:00", "13:30"],
  },
  ecology: {
    icon: Leaf,
    gradientColors: ["hsl(184 72% 22%)", "hsl(152 54% 32%)"],
    time: ["18:40", "20:10"],
  },
} as const satisfies Record<
  string,
  LessonVisual & { time: readonly [string, string] }
>;

export type AccentLessonId = keyof typeof accentLessons;
