// Transformed Article type for UI components (ArticleCard, ArticlesGallery)
export interface Article {
  id: string;
  title: string;
  category: string[];
  image: string;
  readTime: string;
  author: string;
  body: string;
  status: string;
  createdAt: string;
  slug: string;
}

// Category type for CategoryFilter
export interface Category {
  id: string;
  name: string;
}

