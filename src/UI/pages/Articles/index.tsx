import { PlusOutlined } from "@ant-design/icons";
import { App, Divider, Flex } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import {
  useArticles,
  useDeleteArticle,
} from "../../../api/services/article.hooks";
import type { GetArticlesResponse } from "../../../api/services/article.type";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { ArticlesGallery } from "./components/ArticlesGallery";
import { ArticlesTable } from "./components/ArticlesTable";
import { DeleteArticleModal } from "./components/DeleteArticleModal";
import { categories } from "./constants";
import styles from "./index.module.css";
import type { Article } from "./types";

export default function Articles() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const [activeCategory, setActiveCategory] = useState(categories[0].name);
  const [currentPage] = useState(1);
  const [pageSize] = useState(10);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

  // Fetch articles with API
  const {
    data: articlesResponse,
    isLoading,
    error,
  } = useArticles({
    page: currentPage,
    limit: pageSize,
    category_id: activeCategory === "View all" ? undefined : activeCategory,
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

  const filteredArticles: Article[] = articlesData.map((article) => ({
    id: article.id,
    title: article.title,
    category: article.category_id,
    image: article.images[0] || "/Image.png",
    readTime: `${article.read_time} min read`,
    author: article.author,
    body: article.body,
    status: "Published",
    createdAt: article.created_at,
  }));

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

      {isLoading ? (
        <div>Loading articles...</div>
      ) : showDataMonipulationButtonsByRole(userRole || "") ? (
        <div>
          <ArticlesTable
            articles={filteredArticles}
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
          articles={filteredArticles}
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
      )}
    </div>
  );
}
