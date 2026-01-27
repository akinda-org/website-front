import React from "react";
import { App, Flex } from "antd";
import { CopyIcon } from "../../../assets/icons";
import { Button } from "../CustomAntdComponents/Button";
import { copyLinkToClipboard } from "../../pages/TopHalalStock/components/TopHalalStockTable/utils";
import styles from "./ArticleContent.module.css";
import { useNavigate } from "react-router-dom";
import type { ArticleCategory } from "../../../api/services/article.type";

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
  const { message } = App.useApp();
  const navigate = useNavigate();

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
          ← Back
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
        <h1 className={styles.title}>{title}</h1>
        <ul className={styles.breadcrumb}>
          {createdAt && (
            <>
              <li className={styles.breadItem}>{createdAt}</li>•
            </>
          )}
          <li className={styles.breadItem}>{author}</li>
          {readTime && (
            <>
              •<li className={styles.breadItem}>{readTime}</li>
            </>
          )}
        </ul>
      </header>
      {image && <img className={styles.cover} src={image} alt={title} />}
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: body }}
      />
      <footer className={styles.footer}>
        <div className={styles.buttons}>
          <Button icon={<CopyIcon />} onClick={handleCopyLink}>
            Copy link
          </Button>
        </div>
      </footer>
    </article>
  );
};
