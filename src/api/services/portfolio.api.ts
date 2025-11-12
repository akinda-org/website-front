import api from "../auth/api";
import type {
  CreatePortfolioFolderRequest,
  CreatePortfolioFolderResponse,
  GetPortfolioFoldersQuery,
  GetPortfolioFoldersResponse,
} from "./portfolio.type";

export const getPortfolioFolders = async (
  query: GetPortfolioFoldersQuery = {}
): Promise<GetPortfolioFoldersResponse> => {
  const response = await api.get<GetPortfolioFoldersResponse>(
    "/portfolio/folders",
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

