import { Divider, Flex } from "antd";
import { useState } from "react";
import { ArticleCard } from "../../components/ArticleCard/ArticleCard";
import { CategoriesList } from "../../components/CategoriesList/CategoriesList";
import Select from "../../components/CustomAntdComponents/Select";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import type { Article } from "../Articles/types";
import styles from "./index.module.css";

const categories = [
  {
    id: "all",
    name: "View all",
  },
  {
    id: "2",
    name: "Finance Fundamentals",
  },
  {
    id: "3",
    name: "Stock Screening",
  },
  {
    id: "4",
    name: "Strategies",
  },
  {
    id: "5",
    name: "Instruments",
  },
  {
    id: "6",
    name: "Risk Management",
  },
  {
    id: "7",
    name: "Case Studies",
  },
];

const articles: Article[] = [
  {
    id: "1",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Strategies"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Fundamentals"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Risk Management"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Instruments"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Strategies"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "6",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Fundamentals"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "7",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Risk Management"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
  {
    id: "8",
    title:
      "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
    category: ["Instruments"],
    image: "/Image.png",
    readTime: "5 min read",
    author: "Author",
    body: "",
    status: "Published",
    createdAt: new Date().toISOString(),
  },
];

export default function Articles() {
  const [activeCategory, setActiveCategory] = useState(categories[0].name);

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <PageTitle withoutMb>Market News</PageTitle>
      </Flex>
      <Divider className={styles.divider} />
      <Select
        value={activeCategory}
        onChange={(value) => {
          setActiveCategory(value);
        }}
        className={styles.categoriesSelect}
      >
        {categories.map((categorie) => (
          <Select.Option value={categorie.name}>{categorie.name}</Select.Option>
        ))}
      </Select>
      <div className={styles.body}>
        <aside className={styles.left}>
          <CategoriesList
            categories={categories}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            title="News Categories"
          />
        </aside>

        <aside className={styles.right}>
          <div className={styles.cards}>
            {articles
              .filter(
                (article) =>
                  activeCategory === "View all" ||
                  article.category.includes(activeCategory)
              )
              .map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
