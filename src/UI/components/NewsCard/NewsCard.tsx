import React, { useState } from "react";
import styles from "./NewsCard.module.css";
import type { News } from "../../../api/services/news.type";
import { Flex } from "antd";
import { useTranslation } from "react-i18next";
import { normalizeNullableText } from "../../../utils/textEncoding";

interface NewsCardProps {
  news: News;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news }) => {
  const { t } = useTranslation();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  const handleClick = () => {
    if (news.url) {
      window.open(news.url, "_blank", "noopener,noreferrer");
    }
  };

  const imageUrl =
    news.images && news.images.length > 0 ? news.images[0] : null;
  // Strip HTML tags from body for preview
  const stripHtml = (html: string): string => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const bodyPreview = news.body ? stripHtml(news.body).substring(0, 150) : "";
  const safeTitle = normalizeNullableText(news.title);
  const safeBody = normalizeNullableText(news.body);
  const safeBodyPreview = normalizeNullableText(bodyPreview);
  const safeAuthor = normalizeNullableText(news.author);
  const safeStatus = normalizeNullableText(news.news_status);

  const getStatusClassName = (status: string): string => {
    switch (status) {
      case "Positive":
        return styles.statusPositive;
      case "Negative":
        return styles.statusNegative;
      case "Neutral":
        return styles.statusNeutral;
      default:
        return styles.statusNeutral;
    }
  };

  return (
    <div className={styles.card} onClick={handleClick}>
      <div className={styles.cardImage}>
        {!imageLoaded && !imageError && imageUrl && (
          <div className={styles.imageSkeleton} />
        )}
        {imageError || !imageUrl ? (
          <div className={styles.imageError}>
            <svg
              width="48"
              height="48"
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
            src={imageUrl}
              alt={safeTitle}
            loading="lazy"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={imageLoaded ? styles.imageLoaded : styles.imageLoading}
          />
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTitle}>{safeTitle}</div>
        {bodyPreview && (
          <div className={styles.cardBodyText}>
            {safeBodyPreview}
            {safeBody}
          </div>
        )}
        <Flex align="center" gap={12}>
          <div className={styles.cardAuthor}>{safeAuthor}</div>
          <div className={styles.tag}>
            {safeStatus.trim() && (
              <div
                className={`${styles.status} ${getStatusClassName(safeStatus)}`}
              >
                {safeStatus}
              </div>
            )}
            {news.read_time && (
              <div className={styles.readTime}>{t("pages.news.minRead", { count: news.read_time })}</div>
            )}
          </div>
        </Flex>
      </div>
    </div>
  );
};


