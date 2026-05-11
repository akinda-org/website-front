import classNames from "classnames";
import styles from "./CategoriesList.module.css";
import type React from "react";

interface props {
  categories: { name: string; id: string }[];
  activeCategoryId: string;
  setActiveCategory: (categoryId: string) => void;
  title?: string;
}
export const CategoriesList: React.FC<props> = ({
  categories,
  activeCategoryId,
  setActiveCategory,
  title = "Article Categories",
}) => {
  return (
    <div className={styles.categories}>
      <div className={styles.categoriesTitle}>{title}</div>
      <ul className={styles.categoriesList}>
        {categories.map((category) => (
          <li
            key={category.id}
            className={classNames(styles.categoriesListItem, {
              [styles.active]: category.id === activeCategoryId,
            })}
            onClick={() => setActiveCategory(category.id)}
            role="button"
            tabIndex={0}
          >
            {category.name}
          </li>
        ))}
      </ul>
    </div>
  );
};
