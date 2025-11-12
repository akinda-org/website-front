import api from "../auth/api";
import type {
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

