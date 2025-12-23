export interface ArticleCategory {
  id: string;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface GetArticleCategoriesResponse {
  success: boolean;
  data: ArticleCategory[];
  error: string;
  message: string;
  last_updated: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

