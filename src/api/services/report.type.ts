// Report types
export interface Report {
  id: string;
  title: string;
  author: string;
  bio: string;
  ticket: string;
  stock_category: string;
  url: string;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetReportsQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  stock?: string;
  stock_id?: string;
  author?: string;
}

export interface CreateReportRequest {
  title: string;
  author: string;
  bio: string;
  stock: string;
  stock_category: string;
  url: string;
}

export interface UpdateReportRequest {
  id: string;
  title: string;
  author: string;
  bio: string;
  stock: string;
  stock_category: string;
  url: string;
}

// API Response types
export interface GetReportsResponse {
  data: Report[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetReportResponse {
  data: Report;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateReportResponse {
  data: Report;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateReportResponse {
  data: Report;
  error: string;
  message: string;
  success: boolean;
}
