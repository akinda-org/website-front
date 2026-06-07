import type { Article as ApiArticle } from "../../../api/services/article.type";
import type { Article as CardArticle } from "../Articles/types";

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

export function mapApiArticleToCard(
  article: ApiArticle,
  t: TranslateFn,
): CardArticle {
  return {
    id: article.id,
    title: article.title,
    category:
      article.categories?.map((cat) => cat.name) ||
      [t("pages.articles.uncategorized")],
    image: article.images?.[0] ?? "",
    readTime: t("pages.articles.minRead", { count: article.read_time || 0 }),
    author: article.author || "",
    body: article.body || "",
    status: t("pages.articles.published"),
    createdAt: article.created_at || "",
    slug: article.slug || "",
  };
}

export function pickRandomArticles<T extends { id: string }>(
  articles: T[],
  excludeId: string,
  count: number,
): T[] {
  const pool = articles.filter((article) => article.id !== excludeId);
  if (pool.length === 0) return [];

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
}
