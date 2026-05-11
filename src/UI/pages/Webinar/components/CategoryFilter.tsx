import { useTranslation } from "react-i18next";
import Select from "../../../components/CustomAntdComponents/Select";
import { webinarCategoryLabel } from "../constants";
import styles from "../index.module.css";
import type { Category } from "../types";

interface CategoryFilterProps {
  categories: Category[];
  activeCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  isSuperAdmin?: boolean;
}

export function CategoryFilter({
  categories,
  activeCategoryId,
  onCategoryChange,
  isSuperAdmin = false,
}: CategoryFilterProps) {
  const { t } = useTranslation();
  return (
    <Select
      value={activeCategoryId}
      onChange={onCategoryChange}
      className={styles.categoriesSelect}
      style={isSuperAdmin ? { marginBottom: "16px" } : {}}
    >
      {categories.map((category) => (
        <Select.Option key={category.id} value={category.id}>
          {webinarCategoryLabel(category.labelKey, t)}
        </Select.Option>
      ))}
    </Select>
  );
}
