import { ArticleCard } from "../../components/ArticleCard/ArticleCard";
import { ArticleContent } from "../../components/ArticleContent/ArticleContent";
import styles from "./index.module.css";
import { useParams } from "react-router-dom";
import { useArticle } from "../../../api/services/article.hooks";

const articles = [
  {
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: "Strategies",
    image: "/Image.png",
    readTime: "5 min read",
  },
  {
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: "Fundamentals",
    image: "/Image.png",
    readTime: "5 min read",
  },
  {
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: "Risk Management",
    image: "/Image.png",
    readTime: "5 min read",
  },
];

export default function ArticleDetails() {
  const { id } = useParams<{ id: string }>();

  // Fetch article data
  const { data: articleResponse, isLoading, error } = useArticle(id || "");

  const article = articleResponse?.data;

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
      // title={article.title}
      // author={article.author}
      // body={article.body}
      // readTime={`${article.read_time} min read`}
      // image={article.images[0] || "/Image.png"}
      />
      <div className={styles.recommendedSection}>
        <h2 className={styles.recommendedTitle}>Recommended for you</h2>
        <div className={styles.cardGrid}>
          {articles.map((article, index) => (
            <ArticleCard key={index} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}
