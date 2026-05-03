// Stock Analysis types
export interface StockAnalysis {
  ticket: string;
  given_by: string;
  id: string;
  title: string;
  body: string;
  company: string;
  sector: string;
  market_cap: string;
  signal: string;
  /** Latest analyst update (e.g. hold, buy, sell, strong-sell); list "Update" column */
  updated_result?: string;
  result: string;
  url: string;
  user_id: string;
  category_id?: string;
  category?: {
    id: string;
    name: string;
    created_at: string;
    updated_at: string;
  };
  data_analytic_created: string;
  data_analytic_updated: string;
  created_at: string;
  updated_at: string;
  report_id: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetStockAnalysesQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  user_id?: string;
  category_id?: string;
  sector?: string;
  from_stock_page?: boolean;
  /** Set to true when accessing from stock list page 'All' tab to enforce feature access check (investor_stock_analyses) */
  from_stock_list_page?: boolean;
}

export interface CreateStockAnalysisRequest {
  body: string;
  category_id: string;
  given_by: string;
  signal: string;
  ticket: string;
  title: string;
  url: string;
}

export interface UpdateStockAnalysisRequest {
  id: string;
  body: string;
  category_id: string;
  given_by: string;
  signal: string;
  ticket: string;
  title: string;
  url: string;
  result?: string;
  updated_result: string;
}

// API Response types
export interface GetStockAnalysesResponse {
  data: StockAnalysis[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
  last_updated: string;
}

export interface GetStockAnalysisResponse {
  data: StockAnalysis;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateStockAnalysisResponse {
  data: StockAnalysis;
  error: string;
  message: string;
  success: boolean;
}

export interface UpdateStockAnalysisResponse {
  data: StockAnalysis;
  error: string;
  message: string;
  success: boolean;
}

// Stock search types
export interface StockSearchResult {
  currency: string;
  exchange: string;
  exchangeFullName: string;
  name: string;
  symbol: string;
}

export interface SearchStocksResponse {
  data: StockSearchResult[];
  error: string;
  message: string;
  success: boolean;
}

// Combined stock analysis types
export interface CreateCombinedStockAnalysisRequest {
  author: string;
  body: string;
  category_id: string;
  signal: string;
  ticket: string;
  title: string;
  url: string;
}

export interface CombinedReport {
  author: string;
  bio: string;
  created_at: string;
  id: string;
  stock_category: string;
  stock_id: string;
  ticket: string;
  title: string;
  updated_at: string;
  url: string;
}

export interface CombinedStockAnalysisData {
  analytics: StockAnalysis;
  report: CombinedReport;
}

export interface CreateCombinedStockAnalysisResponse {
  data: CombinedStockAnalysisData;
  error: string;
  message: string;
  success: boolean;
}

// Stock sectors types
export interface StockSector {
  sector: string;
}

export interface GetStockSectorsResponse {
  data: StockSector[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

// Latest stock analyses response (public endpoint)
export interface GetLatestStockAnalysesResponse {
  data: StockAnalysis[];
  error: string;
  message: string;
  success: boolean;
}
