import { Paperclip } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { Ink, inkAt } from "@/components/motion/Ink";
import { LessonCard } from "./LessonCard";
import styles from "./Materials.module.css";

export function Materials() {
  const t = useTranslations("AppShowcase.preview.materials");
  const cards = useTranslations("DecorativeCards");
  return (
    <div aria-hidden="true" data-ink="" className={styles.materials}>
      <div className={`ink-drop ${styles.notes}`}>
        <Paperclip weight="bold" size={32} className="ink-drop" style={inkAt(480)} />
        <strong>{t("file")}</strong>
        <svg viewBox="0 0 120 78" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <Ink d="M4 9c9-5 14 4 23-1s15 3 24-1 13 2 20 0M4 22c12-4 19 3 31-1s18 2 27-1" at={560} total={392} />
          <Ink d="M8 72V36M4 68h58M10 66C22 64 25 42 35 42S47 60 60 40" at={854} total={252} />
          <Ink d="M76 44c7-4 10 3 17-1s9 2 14 0M76 56c9-4 12 3 21-1M76 68c6-3 9 2 15 0" at={1043} total={392} />
        </svg>
      </div>
      <div className={`ink-drop ${styles.photo}`} style={inkAt(160)}>
        <svg viewBox="0 0 120 84" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path fill="#27594e" d="M0 0h120v84H0z" />
          <path fill="#9a6b42" d="M0 77h120v7H0z" />
          <path stroke="#fff" strokeOpacity=".09" strokeWidth="12" d="M12 62C40 40 76 60 112 22" />
          <Ink stroke="#f4f1e4" strokeWidth="2.2" d="M20 12v50M12 55h50M20 55C32 53 32 24 42 24S50 44 59 18" at={700} total={252} />
          <Ink stroke="#ffd98a" strokeWidth="2.2" d="M32 55V38M50 55V36M34 53l6-6M39 53l9-9" at={889} total={200} />
          <Ink stroke="#f4f1e4" strokeWidth="2.2" d="M80 17c-7-3-6 5-6 13s0 14-7 12M85 27l8 11M93 27l-8 11M100 29c2 5 5 5 7 0M107 29c0 9-1 13-6 13M72 56h34" at={1039} total={546} />
          <Ink stroke="#fff" strokeWidth="3.4" d="M84 74h11" at={1448} total={200} />
        </svg>
        {t("photo")}
      </div>
      <LessonCard className={`mb-0 ${styles.pinned}`} lesson={{
        id: "materials", subjectIndex: 0, timeStart: "09:00", timeEnd: "10:30", displayRoom: "204",
        subjectName: cards.raw("subjects")[0], displayType: cards.raw("types")[0], teacherName: cards.raw("teachers")[0],
      }} />
    </div>
  );
}
