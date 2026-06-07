import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import type { Article } from "../Articles/types";
import { normalizeNullableText } from "../../../utils/textEncoding";
import styles from "./RelatedArticleCard.module.css";

interface RelatedArticleCardProps {
  article: Article;
}

export function RelatedArticleCard({ article }: RelatedArticleCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const safeTitle = normalizeNullableText(article.title);

  return (
    <Link
      to={PathGenerators.ARTICLE_DETAIL(article.slug)}
      className={styles.cardLink}
    >
      <article className={styles.card}>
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
                aria-hidden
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
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageError(true);
                setImageLoaded(true);
              }}
              className={imageLoaded ? styles.imageLoaded : styles.imageLoading}
            />
          )}
        </div>
        <div className={styles.cardBody}>
          <h3 className={styles.cardTitle}>{safeTitle}</h3>
          <span className={styles.readTime}>{article.readTime}</span>
        </div>
      </article>
    </Link>
  );
}

export function RelatedArticleCardSkeleton() {
  return (
    <div className={styles.skeleton} aria-hidden>
      <div className={styles.skeletonImage} />
      <div className={styles.skeletonTitle} />
      <div className={styles.skeletonTitleShort} />
      <div className={styles.skeletonMeta} />
    </div>
  );
}
