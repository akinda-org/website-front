import { CaretRightOutlined } from "@ant-design/icons";
import { useState } from "react";
import type { Lesson } from "../Academy/academyData";
import styles from "./CourseContentAccordion.module.css";

interface CourseContentAccordionProps {
  topics: Lesson[];
  activeTopicId?: string;
  onSelectTopic: (topicId: string) => void;
}

export function CourseContentAccordion({
  topics,
  activeTopicId,
  onSelectTopic,
}: CourseContentAccordionProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className={styles.accordion}>
      <button
        type="button"
        className={styles.dropdownHeader}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <CaretRightOutlined
          className={styles.caret}
          rotate={isOpen ? 90 : 0}
        />
        <span className={styles.dropdownTitle}>
          {topics.length} topics
        </span>
      </button>
      {isOpen && (
        <div className={styles.topics}>
          {topics.map((topic, index) => {
            const active = topic.id === activeTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                className={`${styles.topic} ${active ? styles.topicActive : ""}`}
                onClick={() => onSelectTopic(topic.id)}
              >
                <span className={styles.topicNumber}>{index + 1}</span>
                <span className={styles.topicTitle}>{topic.title}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
