import { Collapse, Checkbox } from "antd";
import type { CollapseProps } from "antd";
import { useState } from "react";
import type { CourseSection } from "../Academy/academyData";
import styles from "./CourseContentBlock.module.css";

interface CourseContentBlockProps {
  sections: CourseSection[];
}

const MOBILE_BREAKPOINT = 768;
const CONTENT_KEY = "course-content";

export const CourseContentBlock = ({ sections }: CourseContentBlockProps) => {
  const totalLessons = sections.reduce(
    (sum, section) => sum + section.lessons.length,
    0
  );

  // Single dropdown: collapsed by default on mobile, expanded on larger screens.
  const [defaultActiveKey] = useState<string[]>(() => {
    const isMobile =
      typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT;
    return isMobile ? [] : [CONTENT_KEY];
  });

  const items: CollapseProps["items"] = [
    {
      key: CONTENT_KEY,
      label: `${sections.length} sections • ${totalLessons} lectures`,
      children: (
        <div className={styles.sections}>
          {sections.map((section) => (
            <div key={section.id} className={styles.section}>
              <div className={styles.sectionTitle}>
                {section.title} • {section.lessons.length} lectures
              </div>
              <div className={styles.lessons}>
                {section.lessons.map((lesson) => (
                  <div key={lesson.id} className={styles.lesson}>
                    <Checkbox disabled checked={lesson.completed} />{" "}
                    {lesson.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>Course content</div>
      <Collapse
        style={{ background: "var(--app-surface)" }}
        items={items}
        defaultActiveKey={defaultActiveKey}
      />
    </div>
  );
};
