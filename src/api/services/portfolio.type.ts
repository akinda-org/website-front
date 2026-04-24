export interface PortfolioFolder {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  access_level?: "public" | "private";
  share_hash?: string;
  share_hash_created_at?: string;
  public_url?: string;
}

export interface PortfolioFoldersPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface GetPortfolioFoldersQuery {
  page?: number;
  limit?: number;
}

export interface GetPortfolioFoldersResponse {
  success: boolean;
  data: PortfolioFolder[];
  pagination: PortfolioFoldersPagination;
  message: string;
  error: string;
}

export interface PortfolioFoldersErrorResponse {
  success: boolean;
  data: string;
  error: string;
  message: string;
}

export interface CreatePortfolioFolderRequest {
  name: string;
}

export interface CreatePortfolioFolderResponse {
  success: boolean;
  data: PortfolioFolder;
  message: string;
  error: string;
}

export interface UpdatePortfolioFolderRequest {
  id: string;
  name: string;
}

export interface UpdatePortfolioFolderResponse {
  success: boolean;
  data: PortfolioFolder;
  message: string;
  error: string;
}

export interface PortfolioStock {
  id: string;
  folder_id: string;
  ticker: string;
  company: string;
  sector: string;
  analyst_rating: string;
  price: number;
  current_price: number;
  change: number;
  quantity: number;
  value: number;
  target_price?: number;
  halal_status?: string;
  ranking?: number | string;
  logoURL?: string;
  added_at: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface PortfolioStocksPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetPortfolioStocksQuery {
  page?: number;
  limit?: number;
  folder_id?: string;
  filter?: string;
  field?: string;
}

export interface GetPortfolioStocksResponse {
  success: boolean;
  data: PortfolioStock[];
  message: string;
  error: string;
  pagination: PortfolioStocksPagination;
}

export interface CreatePortfolioStockRequest {
  folder_id: string;
  ticker: string;
  quantity: number;
}

export interface CreatePortfolioStockResponse {
  success: boolean;
  data: PortfolioStock;
  message: string;
  error: string;
}

export interface UpdatePortfolioStockRequest {
  id: string;
  ticker: string;
}

export interface UpdatePortfolioStockResponse {
  success: boolean;
  data: PortfolioStock;
  message: string;
  error: string;
}

export interface PortfolioAnalyticsItem {
  name: string;
  total_value: number;
  percentage: number;
}

export interface PortfolioAnalyticsResponse {
  success: boolean;
  data: {
    industry_analitics: PortfolioAnalyticsItem[];
    sector_analitics: PortfolioAnalyticsItem[];
    total_portfolio_value: number;
    change_percentage: number;
    sum_wallet: number;
    today_profit_loss_amount: number;
    today_profit_loss_percentage: number;
  };
}

export interface UpdatePortfolioAccessRequest {
  id: string;
  access_level: "public" | "private";
}

export interface UpdatePortfolioAccessResponse {
  success: boolean;
  data: PortfolioFolder;
  message: string;
  error: string;
}

export interface GetPublicPortfolioQuery {
  page?: number;
  limit?: number;
}

export interface GetPublicPortfolioResponse {
  success: boolean;
  folder: PortfolioFolder;
  portfolios: PortfolioStock[];
  pagination: PortfolioStocksPagination;
}
