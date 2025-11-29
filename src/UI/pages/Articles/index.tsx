import { PlusOutlined } from "@ant-design/icons";
import { Divider, Flex, App } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { ArticlesGallery } from "./components/ArticlesGallery";
import { ArticlesTable } from "./components/ArticlesTable";
import { CategoryFilter } from "./components/CategoryFilter";
import { categories } from "./constants";
import styles from "./index.module.css";
import type { Article } from "./types";
import {
  useArticles,
  useDeleteArticle,
} from "../../../api/services/article.hooks";
import type { GetArticlesResponse } from "../../../api/services/article.type";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

export default function Articles() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const isSuperAdmin = userRole === "super-admin";
  const [activeCategory, setActiveCategory] = useState(categories[0].name);
  const [currentPage] = useState(1);
  const [pageSize] = useState(10);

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

  const handleDelete = async (record: Article) => {
    try {
      await deleteArticleMutation.mutateAsync(String(record.id));
      message.success("Article deleted successfully");
    } catch (error) {
      message.error("Failed to delete article");
      console.error("Delete article error:", error);
    }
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
        {isSuperAdmin && (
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
          <CategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            isSuperAdmin={true}
          />
          <ArticlesTable
            articles={filteredArticles}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
          />
        </div>
      ) : (
        <>
          <CategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
          <ArticlesGallery
            articles={filteredArticles}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </>
      )}
    </div>
  );
}
