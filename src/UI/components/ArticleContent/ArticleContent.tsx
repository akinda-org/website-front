import React from "react";
import { App, Flex } from "antd";
import { useTranslation } from "react-i18next";
import { CopyIcon } from "../../../assets/icons";
import { Button } from "../CustomAntdComponents/Button";
import { copyLinkToClipboard } from "../../pages/TopHalalStock/components/TopHalalStockTable/utils";
import styles from "./ArticleContent.module.css";
import { useNavigate } from "react-router-dom";
import type { ArticleCategory } from "../../../api/services/article.type";
import { normalizeNullableText } from "../../../utils/textEncoding";

interface ArticleContentProps {
  title: string;
  author: string;
  body: string;
  readTime: string;
  image?: string;
  categories?: ArticleCategory[];
  createdAt?: string;
}

export const ArticleContent: React.FC<ArticleContentProps> = ({
  title,
  author,
  body,
  readTime,
  image,
  categories,
  createdAt,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const safeTitle = normalizeNullableText(title);
  const safeAuthor = normalizeNullableText(author);
  const safeReadTime = normalizeNullableText(readTime);
  const safeBody = normalizeNullableText(body);

  const handleCopyLink = () => {
    copyLinkToClipboard(message);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <article>
      {/* Back Button */}
      <div className={styles.header} style={{ marginBottom: 16 }}>
        <Button onClick={handleBack} type="default" style={{ marginBottom: 8 }}>
          {t("pages.articles.back")}
        </Button>
      </div>
      <header className={styles.header}>
        <Flex gap={8} wrap >
        {categories?.length && categories.map(category=>
            <ul className={styles.categories}>
              <li className={styles.category}>{category.name}</li>
            </ul>
        )}
        </Flex>
        <h1 className={styles.title}>{safeTitle}</h1>
        <ul className={styles.breadcrumb}>
          {createdAt && (
            <>
              <li className={styles.breadItem}>{createdAt}</li>•
            </>
          )}
          <li className={styles.breadItem}>{safeAuthor}</li>
          {safeReadTime && (
            <>
              •<li className={styles.breadItem}>{safeReadTime}</li>
            </>
          )}
        </ul>
      </header>
      {image && <img className={styles.cover} src={image} alt={safeTitle} />}
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: safeBody }}
      />
      <footer className={styles.footer}>
        <div className={styles.buttons}>
          <Button icon={<CopyIcon />} onClick={handleCopyLink}>
            {t("pages.articles.copyLink")}
          </Button>
        </div>
      </footer>
    </article>
  );
};
