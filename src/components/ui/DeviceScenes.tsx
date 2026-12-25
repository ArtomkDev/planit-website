import { BellRinging } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { inkAt } from "@/components/motion/Ink";
import { previewWeek } from "./preview-week";
import styles from "./DeviceScenes.module.css";

export function AndroidScene() {
  const t = useTranslations("AppShowcase");
  return (
    <div aria-hidden="true" data-ink="" className={styles.scene}>
      <div className={`ink-rise ${styles.phone} ${styles.android}`}>
        <i className={styles.camera} />
        <div className={`ink-pop ${styles.widget}`} style={inkAt(320)}>
          <span>{t("preview.widgets.today")}</span>
          <strong>{t("preview.widgets.subject")}</strong>
          <span>09:00 – 10:30 · {t("room")}</span>
        </div>
        <div className={styles.apps}><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}

export function PhoneReminderScene() {
  const t = useTranslations("AppShowcase");
  return (
    <div aria-hidden="true" data-ink="" className={styles.scene}>
      <div className={`ink-rise ${styles.phone} ${styles.ios}`}>
        <i className={styles.island} />
        <b className={styles.clock}>8:50</b>
        <div className={`ink-drop ${styles.reminder}`} style={inkAt(420)}>
          <BellRinging weight="fill" size={20} className="ink-ring" style={inkAt(960)} />
          <div>
            <strong>{t("preview.widgets.subject")}</strong>
            <span>{t("before", { minutes: 10 })} · {t("room")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BrowserScene() {
  const t = useTranslations("Hero.preview.days");
  return (
    <div aria-hidden="true" data-ink="" className={styles.scene}>
      <div className={`ink-rise ${styles.browser}`}>
        <div className={styles.address}><i /><span>app.planitflow.com</span></div>
        <div className={styles.week}>
          {previewWeek.map(({ day, lessons }, index) => (
            <div key={day}>
              <span>{t(day)}</span>
              {lessons.map(([start, length, color]) => (
                <i key={start} className="ink-pop" style={{ ...inkAt(260 + index * 80 + start * 60), top: 26 + start * 25, height: length * 25 - 4, background: color }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
