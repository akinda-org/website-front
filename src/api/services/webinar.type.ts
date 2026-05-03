// Webinar types
export interface Webinar {
  id: string;
  title: string;
  body: string;
  categories: string;
  img_url: string;
  url: string;
  created_at: string;
  updated_at: string;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetWebinarsQuery {
  page?: number;
  limit?: number;
  field?: string;
  filter?: string;
  category?: string;
}

export interface CreateWebinarRequest {
  title: string;
  body: string;
  categories: string;
  img_url: string;
  url: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface UpdateWebinarRequest {
  id: string;
  title: string;
  body: string;
  categories: string;
  img_url: string;
  url: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

// API Response types
export interface GetWebinarsResponse {
  data: Webinar[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetWebinarResponse {
  data: Webinar;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateWebinarResponse {
  data: Webinar;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateWebinarResponse {
  data: Webinar;
  error: string;
  message: string;
  success: boolean;
}
