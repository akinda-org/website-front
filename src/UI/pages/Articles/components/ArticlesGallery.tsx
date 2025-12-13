import React from "react";
import { CategoriesList } from "../../../components/CategoriesList/CategoriesList";
import { ArticleCard } from "../../../components/ArticleCard/ArticleCard";
import { useArticleCategories } from "../../../../api/services/article-category.hooks";
import styles from "../index.module.css";
import type { Article } from "../../../../api/services/article.type";

interface ArticlesGalleryProps {
  articles: Article[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export function ArticlesGallery({
  articles,
  activeCategory,
  onCategoryChange,
}: ArticlesGalleryProps) {
  // Fetch categories from API
  const { data: categoriesResponse, isLoading: isLoadingCategories } =
    useArticleCategories();

  // Transform API categories to format expected by CategoriesList
  // Add "View all" option at the beginning
  const categories = React.useMemo(() => {
    const apiCategories = categoriesResponse?.data || [];
    const transformedCategories = apiCategories.map((category) => ({
      id: category.id || 0,
      name: category.name,
    }));

    // Add "View all" option at the beginning
    return [{ id: 0, name: "View all" }, ...transformedCategories];
  }, [categoriesResponse]);

  // Handle category change - convert name to ID for API
  const handleCategoryChange = React.useCallback(
    (categoryName: string) => {
      if (categoryName === "View all") {
        onCategoryChange("all");
      } else {
        // Find category ID by name
        const category = categories.find((cat) => cat.name === categoryName);
        if (category) {
          onCategoryChange(category.id.toString());
        }
      }
    },
    [categories, onCategoryChange]
  );

  // Get active category name for display
  const activeCategoryName = React.useMemo(() => {
    if (activeCategory === "all") {
      return "View all";
    }
    const category = categories.find(
      (cat) => cat.id.toString() === activeCategory
    );
    return category?.name || "View all";
  }, [activeCategory, categories]);

  return (
    <div className={styles.body}>
      <aside className={styles.left}>
        {isLoadingCategories ? (
          <div>Loading categories...</div>
        ) : (
          <CategoriesList
            categories={categories}
            activeCategory={activeCategoryName}
            setActiveCategory={handleCategoryChange}
          />
        )}
      </aside>

      <aside className={styles.right}>
        <div className={styles.cards}>
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </aside>
    </div>
  );
}
