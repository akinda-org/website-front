import { useTranslation } from "react-i18next";
import type { CourseLevel } from "../academyData";
import { academyCourses, courseLevels } from "../academyData";
import { CourseCard } from "./CourseCard";
import styles from "./AcademyLearnerView.module.css";

const levelMeta: Record<
  CourseLevel,
  { labelKey: string; subtitleKey: string; className: string }
> = {
  Beginner: {
    labelKey: "pages.academy.levels.beginner",
    subtitleKey: "pages.academy.levels.beginnerSubtitle",
    className: styles.levelBeginner,
  },
  Intermediate: {
    labelKey: "pages.academy.levels.intermediate",
    subtitleKey: "pages.academy.levels.intermediateSubtitle",
    className: styles.levelIntermediate,
  },
  Advanced: {
    labelKey: "pages.academy.levels.advanced",
    subtitleKey: "pages.academy.levels.advancedSubtitle",
    className: styles.levelAdvanced,
  },
};

export function AcademyLearnerView() {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{t("pages.academy.pageTitle")}</h1>
        <p className={styles.pageDescription}>
          {t("pages.academy.pageDescription")}
        </p>
      </header>

      <div className={styles.wrapper}>
        {courseLevels.map((level) => {
          const courses = academyCourses.filter(
            (course) => course.level === level
          );
          if (courses.length === 0) return null;

          const meta = levelMeta[level];

          return (
            <section key={level} className={styles.section}>
              <div className={styles.sectionHeader}>
                <div className={styles.headingRow}>
                  <span className={`${styles.levelBadge} ${meta.className}`}>
                    {t(meta.labelKey)}
                  </span>
                  <span className={styles.count}>
                    {t("pages.academy.coursesCount", { count: courses.length })}
                  </span>
                </div>
                <p className={styles.subtitle}>{t(meta.subtitleKey)}</p>
              </div>
              <div className={styles.grid}>
                {courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
