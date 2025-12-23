import React from "react";
import { App } from "antd";
import { CopyIcon } from "../../../assets/icons";
import { Button } from "../CustomAntdComponents/Button";
import { copyLinkToClipboard } from "../../pages/TopHalalStock/components/TopHalalStockTable/utils";
import styles from "./ArticleContent.module.css";

interface ArticleContentProps {
  title: string;
  author: string;
  body: string;
  readTime: string;
  image?: string;
  categoryName?: string;
  createdAt?: string;
}

export const ArticleContent: React.FC<ArticleContentProps> = ({
  title,
  author,
  body,
  readTime,
  image,
  categoryName,
  createdAt,
}) => {
  const { message } = App.useApp();

  const handleCopyLink = () => {
    copyLinkToClipboard(message);
  };

  return (
    <article>
      <header className={styles.header}>
        {categoryName && (
          <ul className={styles.categories}>
            <li className={styles.category}>{categoryName}</li>
          </ul>
        )}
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
