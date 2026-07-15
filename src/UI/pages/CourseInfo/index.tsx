import {
  CheckCircleFilled,
  CheckOutlined,
  GlobalOutlined,
  StarFilled,
  YoutubeOutlined,
} from "@ant-design/icons";
import { Divider } from "antd";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Award, UsersIcon } from "../../../assets/icons";
import { PathGenerators, Paths } from "../../../router/paths";
import { useIsIOS } from "../../../hooks/useIsIOS";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { NameTableValue } from "../../components/TableValues/NameTableValue/NameTableValue";
import { getCourseById } from "../Academy/academyData";
import { CourseBreadcrumb } from "../Academy/components/CourseBreadcrumb";
import { useEnrollment } from "../Academy/useEnrollment";
import { useIsInvestorSubscriber } from "../Academy/useInvestorSubscription";
import { CourseContentBlock } from "./CourseContentBlock";
import { PriceBlock } from "./PriceBlock";
import styles from "./index.module.css";

export default function CourseInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isEnrolled, enroll } = useEnrollment();
  const isInvestor = useIsInvestorSubscriber();
  const isIOS = useIsIOS();

  const course = getCourseById(id);

  // Capture enrollment state on first render so buying now (which flips the
  // flag) doesn't trigger the "already enrolled" redirect mid-celebration.
  const initiallyEnrolledRef = useRef(
    course ? isEnrolled(course.id) : false
  );
  const [showCongrats, setShowCongrats] = useState(false);

  useEffect(() => {
    if (course && initiallyEnrolledRef.current) {
      navigate(PathGenerators.COURSE_DASHBOARD_ID(String(course.id)), {
        replace: true,
      });
    }
  }, [course, navigate]);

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

  const handleEnroll = () => {
    enroll(course.id);
    setShowCongrats(true);
  };

  const goToCourse = () => {
    navigate(PathGenerators.COURSE_DASHBOARD_ID(String(course.id)));
  };

  // CTA rules:
  // - Coming soon: disabled "Coming soon".
  // - Beginner: always "Enroll".
  // - Intermediate / Advanced: "Enroll" for Investor subscribers, else "Upgrade".
  let ctaLabel = "Enroll";
  let ctaDisabled = false;
  let onCta = handleEnroll;

  if (course.comingSoon) {
    ctaLabel = "Coming soon";
    ctaDisabled = true;
    onCta = () => {};
  } else if (course.level !== "Beginner" && !isInvestor) {
    ctaLabel = "Upgrade";
    ctaDisabled = isIOS;
    onCta = isIOS ? () => {} : () => navigate(Paths.SUBSCRIPTIONS);
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <CourseBreadcrumb level={course.level} courseTitle={course.title} />
        <h1 className={styles.courseName}>{course.title}</h1>
        <p className={styles.courseDescription}>{course.shortDescription}</p>
        <Divider />
      </div>
      <div className={styles.right}>
        <ul className={styles.breadcrumb}>
          <li className={styles.breadItem}>Created by {course.author}</li>•
          <li className={styles.breadItem}>
            <span className={styles.stars}>
              {Array.from({ length: 5 }).map((_, index) => (
                <StarFilled key={index} />
              ))}
            </span>
            Rating
          </li>
          •
          <li className={styles.breadItem}>
            <GlobalOutlined /> {course.language}
          </li>
        </ul>
        <section>
          <div className={styles.sectionTitle}>What you'll learn</div>
          <div className={styles.learn}>
            {course.whatYouLearn.map((item, index) => (
              <div className={styles.learnItem} key={index}>
                <div className={styles.learnIcon}>
                  <CheckOutlined />
                </div>
                <div className={styles.learnText}>{item}</div>
              </div>
            ))}
          </div>
        </section>
        <section>
          <CourseContentBlock sections={course.sections} />
        </section>
        <section>
          <div className={styles.sectionTitle}>Description</div>
          <div className={styles.descriptionSection}>
            {course.description.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section>
          <div className={styles.sectionTitle}>Instructor</div>
          <div>
            <NameTableValue name={course.author} email={course.authorTitle} />
            <div className={styles.infoCards}>
              <div className={styles.card}>
                <div className={styles.title}>Instructor Rating</div>
                <div>
                  <div className={styles.icon}>
                    <span className={styles.instructorStars}>
                      {Array.from({ length: 5 }).map((_, index) => (
                        <StarFilled key={index} />
                      ))}
                    </span>
                  </div>
                  <div className={styles.number}>{course.instructor.rating}</div>
                </div>
              </div>
              <div className={styles.card}>
                <div className={styles.title}>Reviews</div>
                <div>
                  <div className={styles.icon}>
                    <Award />
                  </div>
                  <div className={styles.number}>
                    {course.instructor.reviews.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className={styles.card}>
                <div className={styles.title}>Students</div>
                <div>
                  <div className={styles.icon}>
                    <UsersIcon />
                  </div>
                  <div className={styles.number}>
                    {course.instructor.students.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className={styles.card}>
                <div className={styles.title}>Courses</div>
                <div>
                  <div className={styles.icon}>
                    <YoutubeOutlined />
                  </div>
                  <div className={styles.number}>
                    {course.instructor.courses}
                  </div>
                </div>
              </div>
            </div>
            {course.instructorBio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>
      <div className={styles.left}>
        <PriceBlock
          image={course.image}
          planName={course.planName}
          ctaLabel={ctaLabel}
          ctaDisabled={ctaDisabled}
          onCta={onCta}
        />
      </div>

      <BaseModal
        open={showCongrats}
        onCancel={() => setShowCongrats(false)}
        width={420}
        title="Congratulations!"
        subtitle={`You're now enrolled in "${course.title}".`}
        icon={<CheckCircleFilled style={{ color: "#079455", fontSize: 24 }} />}
        footer={
          <Button type="primary" size="large" onClick={goToCourse}>
            Start Learning
          </Button>
        }
      >
        <p style={{ margin: 0 }}>
          Your course is ready. Jump in and start your first lesson whenever
          you're ready.
        </p>
      </BaseModal>
    </div>
  );
}
