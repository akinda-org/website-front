// Article types
export interface Article {
  id: string;
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetArticlesQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  category_id?: string;
}

export interface CreateArticleRequest {
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
}

export interface UpdateArticleRequest {
  id: string;
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
}

// API Response types
export interface GetArticlesResponse {
  data: Article[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetArticleResponse {
  data: Article;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateArticleResponse {
  data: Article;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateArticleResponse {
  data: Article;
  error: string;
  message: string;
  success: boolean;
}
