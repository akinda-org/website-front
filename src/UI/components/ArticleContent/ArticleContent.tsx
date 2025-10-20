import { CopyIcon } from "../../../assets/icons"
import { Button } from "../CustomAntdComponents/Button"
import styles from "./ArticleContent.module.css"

interface ArticleContentProps {
  title: string;
  author: string;
  body: string;
  readTime: string;
  image: string;
}

export const ArticleContent: React.FC<ArticleContentProps> = ({ title, author, body, readTime, image }) => {
    return (
        <article>
            <header className={styles.header}>
                <ul className={styles.categories}>
                    <li className={styles.category}>Finance Fundamentals</li>
                    <li className={styles.category}>Tools</li>
                    <li className={styles.category}>Risk Management</li>
                </ul>
                <h1 className={styles.title}>{title}</h1>
                <ul className={styles.breadcrumb}>
                    <li className={styles.breadItem}>{readTime}</li>
                    •
                    <li className={styles.breadItem}>{author}</li>
                </ul>
            </header>
            <img className={styles.cover} src={image} />
            <div className={styles.text} dangerouslySetInnerHTML={{ __html: body }} />
            <footer className={styles.footer}>
                <div className={styles.buttons}>
                    <Button icon={<CopyIcon />}>Copy link</Button>
                </div>
            </footer>
        </article>
    )
}