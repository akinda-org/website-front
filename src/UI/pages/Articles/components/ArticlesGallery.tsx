import React from "react";
import { useQueryState } from "nuqs";
import { useTranslation } from "react-i18next";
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
  onPageChange: (page: number, newPageSize?: number) => void;
}

export function ArticlesGallery({
  articles,
  isLoading = false,
  pagination,
  currentPage,
  pageSize,
  onPageChange,
}: ArticlesGalleryProps) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const { data: categoriesResponse, isLoading: isLoadingCategories } =
    useArticleCategories();

  const categories = React.useMemo(() => {
    const apiCategories = categoriesResponse?.data || [];
    const transformedCategories = apiCategories.map((category) => ({
      id: category.id,
      name: category.name,
    }));

    return [{ id: "all", name: t("pages.articles.viewAll") }, ...transformedCategories];
  }, [categoriesResponse, t]);

  const selectOptions = React.useMemo(() => {
    return categories.map((category) => ({
      label: category.name,
      value: category.id,
    }));
  }, [categories]);

  const handleCategoryChange = React.useCallback(
    (categoryId: string) => {
      setActiveCategory(categoryId);
    },
    [setActiveCategory],
  );

  const activeCategoryValue = activeCategory || "all";

  const handlePageChange = React.useCallback(
    (page: number, newPageSize?: number) => {
      onPageChange(page, newPageSize);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [onPageChange],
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
              onChange={(value) =>
                handleCategoryChange(value || "all")
              }
              placeholder={t("pages.articles.selectCategoryPlaceholder")}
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
                activeCategoryId={activeCategoryValue}
                setActiveCategory={handleCategoryChange}
                title={t("pages.articles.categoriesTitle")}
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
                <p className={styles.emptyText}>{t("pages.articles.emptyState")}</p>
              </div>
            ) : (
              articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))
            )}
          </div>

          <Divider />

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
