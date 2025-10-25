export interface StockCategory {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface GetStockCategoriesResponse {
  success: boolean;
  data: StockCategory[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
