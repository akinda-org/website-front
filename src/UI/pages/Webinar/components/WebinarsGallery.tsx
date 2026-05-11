import { useTranslation } from "react-i18next";
import { CategoriesList } from "../../../components/CategoriesList/CategoriesList";
import { WebinarCard } from "../../../components/WebinarCard/WebinarCard";
import { webinarCategoryLabel } from "../constants";
import type { Webinar, Category } from "../types";
import styles from "../index.module.css";

interface WebinarsGalleryProps {
  webinars: Webinar[];
  categories: Category[];
  activeCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
}

export function WebinarsGallery({
  webinars,
  categories,
  activeCategoryId,
  onCategoryChange,
}: WebinarsGalleryProps) {
  const { t } = useTranslation();
  const categoriesForList = categories.map((c) => ({
    id: c.id,
    name: webinarCategoryLabel(c.labelKey, t),
  }));

  return (
    <div className={styles.body}>
      <aside className={styles.left}>
        <CategoriesList
          categories={categoriesForList}
          activeCategoryId={activeCategoryId}
          setActiveCategory={onCategoryChange}
          title={t("pages.webinars.categoriesTitle")}
        />
      </aside>

      <aside className={styles.right}>
        <div className={styles.cards}>
          {webinars.map((webinar) => (
            <WebinarCard key={webinar.id} webinar={webinar} />
          ))}
        </div>
      </aside>
    </div>
  );
}
