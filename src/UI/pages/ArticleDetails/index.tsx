import React from "react";
import dayjs from "dayjs";
import { ArticleContent } from "../../components/ArticleContent/ArticleContent";
import styles from "./index.module.css";
import { useParams } from "react-router-dom";
import { useArticle } from "../../../api/services/article.hooks";

export default function ArticleDetails() {
  const { id } = useParams<{ id: string }>();

  // Fetch article data
  const { data: articleResponse, isLoading, error } = useArticle(id || "");

  const article = articleResponse?.data;

  // Format date
  const formattedDate = React.useMemo(() => {
    if (!article?.created_at) return undefined;
    return dayjs(article.created_at).format("MMM DD, YYYY h:mm A");
  }, [article?.created_at]);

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
        categoryName={article.article.category.name}
        title={article.article.title}
        author={article.article.author}
        body={article.article.body}
        readTime={`${article.article.read_time} min read`}
        image={article.article.images[0] || "/Image.png"}
        createdAt={formattedDate}
      />
    </div>
  );
}
