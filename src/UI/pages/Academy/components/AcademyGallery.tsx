import { CategoriesList } from "../../../components/CategoriesList/CategoriesList";
import { WebinarCard } from "../../../components/WebinarCard/WebinarCard";
import type { Course, Category } from "../types";
import styles from "../index.module.css";

interface AcademyGalleryProps {
  courses: Course[];
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export function AcademyGallery({
  courses,
  categories,
  activeCategory,
  onCategoryChange,
}: AcademyGalleryProps) {
  return (
    <div className={styles.courses}>
      {courses.map((course) => (
        <WebinarCard key={course.id} webinar={course} />
      ))}
    </div>
  );
}
