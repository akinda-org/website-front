import React from "react";
import { useTranslation } from "react-i18next";
import { useArticles } from "../../../api/services/article.hooks";
import {
  RelatedArticleCard,
  RelatedArticleCardSkeleton,
} from "./RelatedArticleCard";
import {
  mapApiArticleToCard,
  pickRandomArticles,
} from "./articleCardMapper";
import styles from "./index.module.css";

const RELATED_FETCH_LIMIT = 20;
const RELATED_DISPLAY_COUNT = 4;

interface RelatedArticlesProps {
  articleId: string;
  categoryId?: string;
}

export function RelatedArticles({
  articleId,
  categoryId,
}: RelatedArticlesProps) {
  const { t } = useTranslation();

  const { data: articlesResponse, isLoading } = useArticles(
    {
      page: 1,
      limit: RELATED_FETCH_LIMIT,
      category_id: categoryId,
    },
    { enabled: !!categoryId },
  );

  const relatedArticles = React.useMemo(() => {
    const articles = articlesResponse?.data ?? [];
    const picked = pickRandomArticles(articles, articleId, RELATED_DISPLAY_COUNT);
    return picked.map((article) => mapApiArticleToCard(article, t));
  }, [articleId, articlesResponse?.data, t]);

  if (!categoryId) return null;

  if (isLoading) {
    return (
      <section className={styles.recommendedSection}>
        <h2 className={styles.recommendedTitle}>
          {t("pages.articles.relatedTopics")}
        </h2>
        <div className={styles.cardGrid}>
          {Array.from({ length: 4 }).map((_, index) => (
            <RelatedArticleCardSkeleton key={index} />
          ))}
        </div>
      </section>
    );
  }

  if (relatedArticles.length === 0) return null;

  return (
    <section className={styles.recommendedSection}>
      <h2 className={styles.recommendedTitle}>
        {t("pages.articles.relatedTopics")}
      </h2>
      <div className={styles.cardGrid}>
        {relatedArticles.map((article) => (
          <RelatedArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}
