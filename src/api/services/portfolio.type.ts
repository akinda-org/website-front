export interface PortfolioFolder {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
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

