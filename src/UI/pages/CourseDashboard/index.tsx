import {
  LeftOutlined,
  PlayCircleFilled,
  RightOutlined,
} from "@ant-design/icons";
import { Progress } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PathGenerators, Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { getCourseById } from "../Academy/academyData";
import { CourseBreadcrumb } from "../Academy/components/CourseBreadcrumb";
import { useEnrollment } from "../Academy/useEnrollment";
import { CourseContentAccordion } from "./CourseContentAccordion";
import styles from "./index.module.css";

export default function CourseDashboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isEnrolled } = useEnrollment();

  const course = getCourseById(id);

  const topics = useMemo(
    () => course?.sections.flatMap((section) => section.lessons) ?? [],
    [course]
  );

  const [activeTopicId, setActiveTopicId] = useState<string | undefined>(
    () => topics[0]?.id
  );

  useEffect(() => {
    if (topics[0]?.id) {
      setActiveTopicId(topics[0].id);
    }
  }, [course?.id, topics]);

  // Non-enrolled users shouldn't reach the dashboard, push them to details.
  useEffect(() => {
    if (course && !isEnrolled(course.id)) {
      navigate(PathGenerators.COURSE_INFO_ID(String(course.id)), {
        replace: true,
      });
    }
  }, [course, isEnrolled, navigate]);

  const activeIndex = topics.findIndex((topic) => topic.id === activeTopicId);
  const activeTopic =
    activeIndex >= 0 ? topics[activeIndex] : topics[0];

  const progress = useMemo(() => {
    if (topics.length === 0 || activeIndex < 0) return 0;
    return Math.round(((activeIndex + 1) / topics.length) * 100);
  }, [topics.length, activeIndex]);

  const goToPrevious = () => {
    if (activeIndex > 0) {
      setActiveTopicId(topics[activeIndex - 1].id);
    }
  };

  const goToNext = () => {
    if (activeIndex < topics.length - 1) {
      setActiveTopicId(topics[activeIndex + 1].id);
    }
  };

  if (!course) {
    return (
      <div className={styles.container}>
        <p>Course not found.</p>
        <Button type="primary" onClick={() => navigate(Paths.ACADEMY)}>
          Back to Academy
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        <CourseBreadcrumb level={course.level} courseTitle={course.title} />
        <div className={styles.player}>
          <img
            className={styles.poster}
            src={course.videoPoster}
            alt={activeTopic?.title ?? course.title}
          />
          <button type="button" className={styles.playButton} aria-label="Play">
            <PlayCircleFilled />
          </button>
        </div>

        <div className={styles.lessonNav}>
          <Button
            className={styles.navButton}
            icon={<LeftOutlined />}
            disabled={activeIndex <= 0}
            onClick={goToPrevious}
          >
            Previous
          </Button>
          <Button
            className={styles.navButton}
            icon={<RightOutlined />}
            iconPosition="end"
            disabled={activeIndex >= topics.length - 1}
            onClick={goToNext}
          >
            Next
          </Button>
        </div>

        <h1 className={styles.courseTitle}>{course.title}</h1>
        <div className={styles.lessonLabel}>
          Now playing: {activeIndex + 1}. {activeTopic?.title}
        </div>
        <p className={styles.description}>{course.shortDescription}</p>
      </div>

      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarTitle}>Course content</div>
          <div className={styles.progressRow}>
            <Progress
              percent={progress}
              size="small"
              strokeColor="#6941c6"
              showInfo={false}
            />
            <span className={styles.progressText}>
              {activeIndex + 1} / {topics.length}
            </span>
          </div>
        </div>
        <CourseContentAccordion
          topics={topics}
          activeTopicId={activeTopicId}
          onSelectTopic={setActiveTopicId}
        />
      </aside>
    </div>
  );
}
