import React from "react";
import { useQueryState } from "nuqs";
import { CategoriesList } from "../../../components/CategoriesList/CategoriesList";
import { ArticleCard } from "../../../components/ArticleCard/ArticleCard";
import CustomSelect from "../../../components/CustomSelect/CustomSelect";
import { CustomPagination } from "../../../components/CustomPagination";
import { useArticleCategories } from "../../../../api/services/article-category.hooks";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import {
  CategoriesListSkeleton,
  ArticleCardSkeleton,
} from "./ArticlesSkeletons";
import styles from "../index.module.css";
import type { Article } from "../types";
import type { Pagination as PaginationType } from "../../../../api/services/article.type";
import { Divider } from "antd";

interface ArticlesGalleryProps {
  articles: Article[];
  isLoading?: boolean;
  pagination?: PaginationType;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number, pageSize?: number) => void;
}

export function ArticlesGallery({
  articles,
  isLoading = false,
  pagination,
  currentPage,
  pageSize,
  onPageChange,
}: ArticlesGalleryProps) {
  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  // Fetch categories from API
  const { data: categoriesResponse, isLoading: isLoadingCategories } =
    useArticleCategories();

  // Transform API categories to format expected by CategoriesList
  // Add "View all" option at the beginning
  const categories = React.useMemo(() => {
    const apiCategories = categoriesResponse?.data || [];
    const transformedCategories = apiCategories.map((category) => ({
      id: category.id, // Keep as string (UUID)
      name: category.name,
    }));

    // Add "View all" option at the beginning (use "all" as id)
    return [{ id: "all", name: "View all" }, ...transformedCategories];
  }, [categoriesResponse]);

  // Transform categories for CustomSelect (mobile)
  const selectOptions = React.useMemo(() => {
    return categories.map((category) => ({
      label: category.name,
      value: category.id, // Already a string
    }));
  }, [categories]);

  // Handle category change - convert name to ID for API
  const handleCategoryChange = React.useCallback(
    (categoryName: string) => {
      if (categoryName === "View all") {
        setActiveCategory("all");
      } else {
        // Find category ID by name
        const category = categories.find((cat) => cat.name === categoryName);
        if (category) {
          setActiveCategory(category.id); // Already a string
        }
      }
    },
    [categories, setActiveCategory]
  );

  // Handle CustomSelect change (mobile)
  const handleSelectChange = React.useCallback(
    (value: string | undefined) => {
      setActiveCategory(value || "all");
    },
    [setActiveCategory]
  );

  // Get active category name for display
  const activeCategoryName = React.useMemo(() => {
    if (activeCategory === "all") {
      return "View all";
    }
    const category = categories.find((cat) => cat.id === activeCategory);
    return category?.name || "View all";
  }, [activeCategory, categories]);

  // Get active category value for CustomSelect
  const activeCategoryValue = React.useMemo(() => {
    return activeCategory || "all";
  }, [activeCategory]);

  // Handle pagination change with scroll to top
  const handlePageChange = React.useCallback(
    (page: number, newPageSize?: number) => {
      onPageChange(page, newPageSize);
      // Scroll to top of articles section
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [onPageChange]
  );

  return (
    <>
      {isMobile && (
        <div className={styles.categoriesSelect}>
          {isLoadingCategories ? (
            <CategoriesListSkeleton />
          ) : (
            <CustomSelect
              value={activeCategoryValue}
              onChange={handleSelectChange}
              placeholder="Выберите категорию"
              options={selectOptions}
            />
          )}
        </div>
      )}
      <div className={styles.body}>
        {!isMobile && (
          <aside className={styles.left}>
            {isLoadingCategories ? (
              <CategoriesListSkeleton />
            ) : (
              <CategoriesList
                categories={categories}
                activeCategory={activeCategoryName}
                setActiveCategory={handleCategoryChange}
              />
            )}
          </aside>
        )}

        <aside className={styles.right}>
          <div className={styles.cards}>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <ArticleCardSkeleton key={index} />
              ))
            ) : articles.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyText}>No articles found</p>
              </div>
            ) : (
              articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))
            )}
          </div>
          
          <Divider/>

          {!isLoading && pagination && pagination.total > 0 && (
            <CustomPagination
              current={currentPage}
              total={pagination.total}
              pageSize={pageSize}
              onChange={handlePageChange}
            />
          )}
        </aside>
      </div>
    </>
  );
}
