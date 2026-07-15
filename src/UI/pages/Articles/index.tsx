import { PlusOutlined } from "@ant-design/icons";
import { App, Divider, Flex } from "antd";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useQueryState } from "nuqs";
import { useAuth } from "../../../api/auth/AuthProvider";
import {
  useArticles,
  useDeleteArticle,
} from "../../../api/services/article.hooks";
import type {
  Article,
  GetArticlesResponse,
} from "../../../api/services/article.type";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { ArticlesGallery } from "./components/ArticlesGallery";
import { ArticlesTable } from "./components/ArticlesTable";
import { DeleteArticleModal } from "./components/DeleteArticleModal";
import styles from "./index.module.css";
import { usePageSEO } from "../../../components/SEO";

const TABLE_PAGE_SIZE = 10;
const GALLERY_PAGE_SIZE = 9;

export default function Articles() {
  usePageSEO("articles");
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const isAdminView = showDataMonipulationButtonsByRole(userRole || "");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

  // Get active category from URL query params using nuqs
  const [activeCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [tablePageSize, setTablePageSize] = useState(TABLE_PAGE_SIZE);
  const [galleryPageSize, setGalleryPageSize] = useState(GALLERY_PAGE_SIZE);
  const queryPageSize = isAdminView ? tablePageSize : galleryPageSize;

  // Reset to first page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  // Fetch articles with API
  const {
    data: articlesResponse,
    isLoading,
    error,
  } = useArticles({
    page: currentPage,
    limit: queryPageSize,
    category_id: activeCategory === "all" ? undefined : activeCategory,
  });

  const deleteArticleMutation = useDeleteArticle();

  const handleEdit = (record: Article) => {
    console.log("Edit article:", record);
    // Navigation handled by ArticlesTable component
  };

  const handleDeleteClick = (record: Article) => {
    setArticleToDelete(record);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (articleId: string) => {
    try {
      await deleteArticleMutation.mutateAsync(articleId);
      message.success(t("pages.articles.deleteSuccess"));
      setIsDeleteModalOpen(false);
      setArticleToDelete(null);
    } catch (error) {
      message.error(t("pages.articles.deleteError"));
      console.error("Delete article error:", error);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setArticleToDelete(null);
  };

  const handleView = (record: Article) => {
    console.log("View article:", record);
    // Navigation handled by ArticlesTable component
  };

  if (error) {
    return (
      <div style={{ color: "var(--app-text)" }}>
        {t("pages.articles.errorLoading", { message: error.message })}
      </div>
    );
  }

  const articlesData = (articlesResponse as GetArticlesResponse)?.data || [];
  const pagination = (articlesResponse as GetArticlesResponse)?.pagination;

  // Transform articles for ArticlesTable (needs status, readTime, createdAt)
  // ArticlesTable expects Article from API type but with additional computed fields
  const articlesForTable = articlesData.map((article) => ({
    ...article,
    status: t("pages.articles.published"),
    readTime: t("pages.articles.minRead", { count: article.read_time }),
    createdAt: article.created_at,
  }));

  // Transform articles for ArticlesGallery/ArticleCard (needs category as string, image, readTime)
  const articlesForGallery = articlesData
    .filter(
      (article) =>
        article && article.categories && article.categories.length > 0
    ) // Filter out articles without categories
    .map((article) => ({
      id: article.id,
      title: article.title,
      category:
        article.categories?.map((cat) => cat.name) || t("pages.articles.uncategorized"),
      image: article.images?.[0],
      readTime: t("pages.articles.minRead", { count: article.read_time || 0 }),
      author: article.author || "",
      body: article.body || "",
      status: t("pages.articles.published"),
      createdAt: article.created_at || "",
      slug: article.slug || "",
    }));

  // Handle pagination change for gallery view
  const handleGalleryPageChange = (page: number, newPageSize?: number) => {
    setCurrentPage(page);
    if (newPageSize && newPageSize !== galleryPageSize) {
      setGalleryPageSize(newPageSize);
      setCurrentPage(1);
    }
  };

  const handleTablePageChange = (page: number, newPageSize?: number) => {
    setCurrentPage(page);
    if (newPageSize) {
      setTablePageSize(newPageSize);
    }
  };

  return (
    <div className={styles.page}>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>{t("pages.articles.title")}</PageTitle>
        {showDataMonipulationButtonsByRole(userRole || "") && (
          <Link to={Paths.ARTICLES_CREATE}>
            <Button size="large" type="primary" icon={<PlusOutlined />}>{t("pages.articles.addArticle")}</Button>
          </Link>
        )}
      </Flex>
      <Divider className={styles.divider} />

      {isAdminView ? (
        <div>
          <ArticlesTable
            articles={articlesForTable}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            onView={handleView}
            loading={isLoading}
            pagination={{
              current: currentPage,
              pageSize: tablePageSize,
              total: pagination?.total || 0,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} articles`,
              onChange: handleTablePageChange,
            }}
          />
          <DeleteArticleModal
            open={isDeleteModalOpen}
            onCancel={handleDeleteCancel}
            article={articleToDelete}
            onDelete={handleDeleteConfirm}
            isDeleting={deleteArticleMutation.isPending}
          />
        </div>
      ) : (
        <ArticlesGallery
          articles={articlesForGallery}
          isLoading={isLoading}
          pagination={pagination}
          currentPage={currentPage}
          pageSize={galleryPageSize}
          onPageChange={handleGalleryPageChange}
        />
      )}
    </div>
  );
}


