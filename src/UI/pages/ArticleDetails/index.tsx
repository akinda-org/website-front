import React from "react";
import dayjs from "dayjs";
import { ArticleContent } from "../../components/ArticleContent/ArticleContent";
import styles from "./index.module.css";
import { useParams } from "react-router-dom";
import { useArticle } from "../../../api/services/article.hooks";
import { RelatedArticles } from "./RelatedArticles";

export default function ArticleDetails() {
  const { slug } = useParams<{ slug: string }>();

  // Fetch article data
  const { data: articleResponse, isLoading, error } = useArticle(slug || "");

  const article = articleResponse?.data.article;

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
        categories={article?.categories}
        title={article.title}
        author={article.author}
        body={article.body}
        readTime={`${article.read_time} min read`}
        image={article.images?.[0]}
        createdAt={formattedDate}
      />
      <RelatedArticles
        articleId={article.id}
        categoryId={
          article.categories?.[0]?.id ?? article.category_ids?.[0]
        }
      />
    </div>
  );
}
