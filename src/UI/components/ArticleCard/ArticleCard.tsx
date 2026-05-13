import React, { useState } from "react";
import styles from "./ArticleCard.module.css";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import type { Article } from "../../pages/Articles/types";
import { normalizeNullableText } from "../../../utils/textEncoding";

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const safeTitle = normalizeNullableText(article.title);

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  return (
    <Link
      to={PathGenerators.ARTICLE_DETAIL(article.slug)}
      className={styles.cardLink}
    >
      <div className={styles.card} key={safeTitle}>
        <div className={styles.cardImage}>
          {!imageLoaded && !imageError && (
            <div className={styles.imageSkeleton} />
          )}
          {imageError ? (
            <div className={styles.imageError}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z"
                  fill="#D0D5DD"
                />
              </svg>
            </div>
          ) : (
            <img
              src={article.image}
              alt={safeTitle}
              loading="lazy"
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={imageLoaded ? styles.imageLoaded : styles.imageLoading}
            />
          )}
        </div>
        <div className={styles.cardBody}>
          <div className={styles.tag}>
            {article.category.map((c, index) => (
              <div key={index} className={styles.category}>
                {normalizeNullableText(c)}
              </div>
            ))}
            <div className={styles.readTime}>{article.readTime}</div>
          </div>
          <div className={styles.cardTitle}>{safeTitle}</div>
        </div>
      </div>
    </Link>
  );
};
