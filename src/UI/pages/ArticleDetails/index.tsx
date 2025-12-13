import React from "react";
import dayjs from "dayjs";
import { ArticleCard } from "../../components/ArticleCard/ArticleCard";
import { ArticleContent } from "../../components/ArticleContent/ArticleContent";
import styles from "./index.module.css";
import { useParams } from "react-router-dom";
import { useArticle } from "../../../api/services/article.hooks";
import { useArticleCategories } from "../../../api/services/article-category.hooks";
import { useArticles } from "../../../api/services/article.hooks";

export default function ArticleDetails() {
  const { id } = useParams<{ id: string }>();

  // Fetch article data
  const { data: articleResponse, isLoading, error } = useArticle(id || "");

  // Fetch categories to get category name
  const { data: categoriesResponse } = useArticleCategories();

  // Fetch recommended articles
  const { data: recommendedArticlesResponse } = useArticles({
    page: 1,
    limit: 3,
  });

  const article = articleResponse?.data;

  // Get category name by category_id
  const categoryName = React.useMemo(() => {
    if (!article?.category_id || !categoriesResponse?.data) return undefined;
    const category = categoriesResponse.data.find(
      (cat) => cat.id === article.category_id
    );
    return category?.name;
  }, [article?.category_id, categoriesResponse]);

  // Format date
  const formattedDate = React.useMemo(() => {
    if (!article?.created_at) return undefined;
    return dayjs(article.created_at).format("MMM DD, YYYY h:mm A");
  }, [article?.created_at]);

  // Prepare recommended articles
  const recommendedArticles = React.useMemo(() => {
    if (!recommendedArticlesResponse?.data) return [];
    return recommendedArticlesResponse.data
      .filter((art) => art.id !== article?.id)
      .slice(0, 3)
      .map((art) => ({
        title: art.title,
        category: categoriesResponse?.data?.find(
          (cat) => cat.id === art.category_id
        )?.name || "Uncategorized",
        image: art.images[0] || "/Image.png",
        readTime: `${art.read_time} min read`,
      }));
  }, [recommendedArticlesResponse, article?.id, categoriesResponse]);

  if (isLoading) {
    return <div>Loading article...</div>;
  }

  if (error) {
    return <div>Error loading article: {error.message}</div>;
  }

  if (!article) {
    return <div>Article not found</div>;
  }

  return (
    <div className={styles.container}>
      <ArticleContent
        title={article.title}
        author={article.author}
        body={article.body}
        readTime={`${article.read_time} min read`}
        image={article.images[0] || "/Image.png"}
        categoryName={categoryName}
        createdAt={formattedDate}
      />
      {recommendedArticles.length > 0 && (
        <div className={styles.recommendedSection}>
          <h2 className={styles.recommendedTitle}>Recommended for you</h2>
          <div className={styles.cardGrid}>
            {recommendedArticles.map((article, index) => (
              <ArticleCard key={index} article={article} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
