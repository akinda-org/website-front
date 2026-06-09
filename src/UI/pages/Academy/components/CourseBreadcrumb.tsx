import { useNavigate } from "react-router-dom";
import { Paths } from "../../../../router/paths";
import type { CourseLevel } from "../academyData";
import styles from "./CourseBreadcrumb.module.css";

interface CourseBreadcrumbProps {
  level: CourseLevel;
  courseTitle: string;
}

const ChevronRight = () => (
  <svg
    className={styles.separator}
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden
  >
    <path
      d="M6 4L10 8L6 12"
      stroke="currentColor"
      strokeWidth="1.33"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function CourseBreadcrumb({ level, courseTitle }: CourseBreadcrumbProps) {
  const navigate = useNavigate();

  return (
    <nav className={styles.nav} aria-label="Breadcrumb">
      <button
        type="button"
        className={styles.link}
        onClick={() => navigate(Paths.ACADEMY)}
      >
        {level}
      </button>
      <ChevronRight />
      <span className={styles.current} aria-current="page">
        {courseTitle}
      </span>
    </nav>
  );
}
