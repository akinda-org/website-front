// News types
export interface News {
  id: string;
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
  type: number;
  url: string;
  news_status: "Positive" | "Negative" | "Neutral";
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetNewsQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  category_id?: string;
  type?: number;
}

export interface CreateNewsRequest {
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
  type: number;
}

export interface UpdateNewsRequest {
  id: string;
  title: string;
  author: string;
  body: string;
  category_id: string;
  images: string[];
  read_time: number;
  type: number;
}

// API Response types
export interface GetNewsListResponse {
  data: News[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetNewsResponse {
  data: News;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateNewsResponse {
  data: News;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateNewsResponse {
  data: News;
  error: string;
  message: string;
  success: boolean;
}
