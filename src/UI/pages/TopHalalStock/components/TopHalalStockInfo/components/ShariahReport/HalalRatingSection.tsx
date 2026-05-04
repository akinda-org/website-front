import { useTranslation } from "react-i18next";
import { clampHalalRating } from "./halalRatingUtils";
import styles from "./shariahReport.module.css";

const P = "pages.topHalal.info.shariahReport.";

interface HalalRatingSectionProps {
  /** Raw value 1–10; clamped for display. */
  rating: number;
}

export function HalalRatingSection({ rating }: HalalRatingSectionProps) {
  const { t } = useTranslation();
  const r = clampHalalRating(rating);

  return (
    <section
      className={styles.halalRatingSection}
      aria-labelledby="halal-rating-heading"
    >
      <div className={styles.halalRatingCard}>
        <div className={styles.halalRatingInner}>
          <h2 id="halal-rating-heading" className={styles.halalRatingTitle}>
            {t(`${P}halalRatingTitle`)}
          </h2>
          <p
            className={styles.halalRatingScore}
            aria-label={t(`${P}halalRatingAria`, { score: r })}
          >
            <span className={styles.halalRatingValue}>{r}</span>
            <span className={styles.halalRatingMax}>/10</span>
          </p>
        </div>
      </div>
    </section>
  );
}
