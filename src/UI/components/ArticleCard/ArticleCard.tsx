import type React from "react";
import styles from "./ArticleCard.module.css";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import type { Article } from "../../pages/Articles/types";

interface props {
  article: Article;
}

export const ArticleCard: React.FC<props> = ({ article }) => {
  
  return (
    <Link to={PathGenerators.ARTICLE_DETAIL_ID(article.id)}>
      <div className={styles.card} key={article.title}>
        <div className={styles.cardImage}>
          <img src={article.image} alt={article.title} />
        </div>
        <div className={styles.cardBody}>
          <div className={styles.tag}>
            {article.category.map(c=><div className={styles.category}>{c}</div>)}
            <div className={styles.readTime}>{article.readTime}</div>
          </div>
          <div className={styles.cardTitle}>{article.title}</div>
        </div>
      </div>
    </Link>
  );
};
