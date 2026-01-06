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

export interface GetArticleCategoryResponse {
  success: boolean;
  data: ArticleCategory;
  error: string;
  message: string;
}

export interface CreateArticleCategoryRequest {
  name: string;
}

export interface CreateArticleCategoryResponse {
  success: boolean;
  data: ArticleCategory;
  error: string;
  message: string;
}

export interface UpdateArticleCategoryRequest {
  id: string;
  name: string;
}

export interface UpdateArticleCategoryResponse {
  success: boolean;
  data: ArticleCategory;
  error: string;
  message: string;
}

export interface DeleteArticleCategoryResponse {
  success: boolean;
  error: string;
  message: string;
}

