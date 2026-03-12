import { PlusOutlined } from "@ant-design/icons";
import { App, Divider, Flex } from "antd";
import { useState, useEffect } from "react";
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

export default function Articles() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

  // Get active category from URL query params using nuqs
  const [activeCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  // Pagination state for gallery view
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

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
    limit: pageSize,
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
      message.success("Article deleted successfully");
      setIsDeleteModalOpen(false);
      setArticleToDelete(null);
    } catch (error) {
      message.error("Failed to delete article");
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
    return <div>Error loading articles: {error.message}</div>;
  }

  const articlesData = (articlesResponse as GetArticlesResponse)?.data || [];
  const pagination = (articlesResponse as GetArticlesResponse)?.pagination;

  // Transform articles for ArticlesTable (needs status, readTime, createdAt)
  // ArticlesTable expects Article from API type but with additional computed fields
  const articlesForTable = articlesData.map((article) => ({
    ...article,
    status: "Published" as const,
    readTime: `${article.read_time} min read`,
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
        article.categories?.map((cat) => cat.name) ||
        "Uncategorized",
      image: article.images?.[0],
      readTime: `${article.read_time || 0} min read`,
      author: article.author || "",
      body: article.body || "",
      status: "Published",
      createdAt: article.created_at || "",
      slug: article.slug || "",
    }));

  // Handle pagination change for gallery view
  const handlePageChange = (page: number, newPageSize?: number) => {
    setCurrentPage(page);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
      // Reset to first page when page size changes
      setCurrentPage(1);
    }
  };

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>Articles</PageTitle>
        {showDataMonipulationButtonsByRole(userRole || "") && (
          <Link to={Paths.ARTICLES_CREATE}>
            <Button size="large" type="primary" icon={<PlusOutlined />}>
              Add Article
            </Button>
          </Link>
        )}
      </Flex>
      <Divider className={styles.divider} />

      {showDataMonipulationButtonsByRole(userRole || "") ? (
        <div>
          <ArticlesTable
            articles={articlesForTable}
            loading={isLoading}
            paginationMeta={pagination}
            currentPage={currentPage}
            pageSize={pageSize}
            onPaginationChange={handlePageChange}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            onView={handleView}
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
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
