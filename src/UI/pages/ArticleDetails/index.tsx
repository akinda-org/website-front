import React, { useMemo } from "react";
import dayjs from "dayjs";
import { ArticleContent } from "../../components/ArticleContent/ArticleContent";
import styles from "./index.module.css";
import { useParams } from "react-router-dom";
import { useArticle } from "../../../api/services/article.hooks";

export default function ArticleDetails() {
  const { id } = useParams<{ id: string }>();

  // Fetch article data
  const { data: articleResponse, isLoading, error } = useArticle(id || "");

  const article = articleResponse?.data.article;

  // Format date
  const formattedDate = React.useMemo(() => {
    if (!article?.created_at) return undefined;
    return dayjs(article.created_at).format("MMM DD, YYYY h:mm A");
  }, [article?.created_at]);

  // Get category names (first category or all categories joined)
  const categoryName = useMemo(() => {
    if (!article?.categories || article.categories.length === 0) {
      return undefined;
    }
    return article.categories.map((cat) => cat.name).join(", ");
  }, [article?.categories]);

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
        categoryName={categoryName}
        title={article.title}
        author={article.author}
        body={article.body}
        readTime={`${article.read_time} min read`}
        image={article.images?.[0]}
        createdAt={formattedDate}
      />
    </div>
  );
}
