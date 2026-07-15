import {
  GlobalOutlined,
  HeartOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import styles from "./ourMission.module.css";

const PILLAR_KEYS = [
  "transparency",
  "education",
  "integrity",
  "community",
] as const;

const PILLAR_ICONS: Record<
  (typeof PILLAR_KEYS)[number],
  typeof SafetyCertificateOutlined
> = {
  transparency: SafetyCertificateOutlined,
  education: GlobalOutlined,
  integrity: HeartOutlined,
  community: TeamOutlined,
};

export default function OurMission() {
  const { t } = useTranslation();
  const p = "pages.staticPages.ourMission.";

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>{t(`${p}eyebrow`)}</p>
          <h1 className={styles.title}>{t(`${p}title`)}</h1>
          <p className={styles.lead}>{t(`${p}lead`)}</p>
        </div>
      </header>

      <section className={styles.believeSection} aria-labelledby="mission-believe">
        <span className={styles.sectionKicker}>{t(`${p}foundationKicker`)}</span>
        <h2 id="mission-believe" className={styles.sectionHeading}>
          {t(`${p}believeHeading`)}
        </h2>
        <p className={styles.believeBody}>{t(`${p}believeBody`)}</p>
      </section>

      <section className={styles.pillarsSection} aria-labelledby="mission-deliver">
        <div className={styles.pillarIntro}>
          <span className={styles.sectionKicker}>{t(`${p}principlesKicker`)}</span>
          <h2 id="mission-deliver" className={styles.sectionHeading}>
            {t(`${p}deliverHeading`)}
          </h2>
        </div>
        <div className={styles.pillarGrid}>
          {PILLAR_KEYS.map((key) => {
            const Icon = PILLAR_ICONS[key];
            return (
              <div key={key} className={styles.pillarCard}>
                <span className={styles.pillarIcon} aria-hidden>
                  <Icon />
                </span>
                <div>
                  <h3 className={styles.pillarTitle}>
                    {t(`${p}pillars.${key}.title`)}
                  </h3>
                  <p className={styles.pillarText}>
                    {t(`${p}pillars.${key}.text`)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.serveSection} aria-labelledby="mission-serve">
        <div className={styles.serveInner}>
          <h2 id="mission-serve" className={styles.serveHeading}>
            {t(`${p}serveHeading`)}
          </h2>
          <p className={styles.serveBody}>{t(`${p}serveBody`)}</p>
        </div>
      </section>
    </article>
  );
}
