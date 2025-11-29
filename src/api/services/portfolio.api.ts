import api from "../auth/api";
import type {
  CreatePortfolioFolderRequest,
  CreatePortfolioFolderResponse,
  CreatePortfolioStockRequest,
  CreatePortfolioStockResponse,
  GetPortfolioFoldersQuery,
  GetPortfolioFoldersResponse,
  GetPortfolioStocksQuery,
  GetPortfolioStocksResponse,
  PortfolioAnalyticsResponse,
  UpdatePortfolioFolderRequest,
  UpdatePortfolioFolderResponse,
  UpdatePortfolioStockRequest,
  UpdatePortfolioStockResponse,
} from "./portfolio.type";

export const getPortfolioFolders = async (
  query: GetPortfolioFoldersQuery = {}
): Promise<GetPortfolioFoldersResponse> => {
  const response = await api.get<GetPortfolioFoldersResponse>(
    "/portfolio/folders/my",
    {
      params: query,
    }
  );

  return response.data;
};

export const createPortfolioFolder = async (
  data: CreatePortfolioFolderRequest
): Promise<CreatePortfolioFolderResponse> => {
  const response = await api.post<CreatePortfolioFolderResponse>(
    "/portfolio/folders",
    data
  );

  return response.data;
};

export const updatePortfolioFolder = async (
  payload: UpdatePortfolioFolderRequest
): Promise<UpdatePortfolioFolderResponse> => {
  const { id, name } = payload;
  const response = await api.put<UpdatePortfolioFolderResponse>(
    `/portfolio/folders/${id}`,
    { name }
  );

  return response.data;
};

export const deletePortfolioFolder = async (id: string): Promise<void> => {
  await api.delete(`/portfolio/folders/${id}`);
};

export const getPortfolioStocks = async (
  query: GetPortfolioStocksQuery
): Promise<GetPortfolioStocksResponse> => {
  const response = await api.get<GetPortfolioStocksResponse>(
    "/portfolio/stocks",
    {
      params: query,
    }
  );

  return response.data;
};

export const createPortfolioStock = async (
  data: CreatePortfolioStockRequest
): Promise<CreatePortfolioStockResponse> => {
  const response = await api.post<CreatePortfolioStockResponse>(
    "/portfolio/stocks",
    data
  );

  return response.data;
};

export const updatePortfolioStock = async (
  payload: UpdatePortfolioStockRequest
): Promise<UpdatePortfolioStockResponse> => {
  const { id, ...rest } = payload;
  const response = await api.put<UpdatePortfolioStockResponse>(
    `/portfolios/stocks/${id}`,
    rest
  );

  return response.data;
};

export const deletePortfolioStock = async (id: string): Promise<void> => {
  await api.delete(`/portfolio/stocks/${id}`);
};

export const getPortfolioAnalytics = async (
  portfolioId: string
): Promise<PortfolioAnalyticsResponse> => {
  const response = await api.get<PortfolioAnalyticsResponse>(
    `/portfolio/folders/${portfolioId}/analytics`
  );

  return response.data;
};
