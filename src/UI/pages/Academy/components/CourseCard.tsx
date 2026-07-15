import { useTranslation } from "react-i18next";
import type { AcademyCourse } from "../academyData";
import { LanguageFlag } from "./LanguageFlag";
import styles from "./CourseCard.module.css";

interface CourseCardProps {
  course: AcademyCourse;
}

export function CourseCard({ course }: CourseCardProps) {
  const { t } = useTranslation();

  const courseTitle = t(`pages.academy.courses.${course.titleKey}`);

  return (
    <div className={`${styles.card} ${styles.cardLocked}`} aria-disabled>
      <div className={styles.image}>
        <img src={course.image} alt={courseTitle} />
        <div className={styles.comingSoon}>{t("pages.academy.comingSoon")}</div>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{courseTitle}</h3>
        <div className={styles.footer}>
          <LanguageFlag language={course.language} />
        </div>
      </div>
    </div>
  );
}
