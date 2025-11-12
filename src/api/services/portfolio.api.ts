import api from "../auth/api";
import type {
  CreatePortfolioFolderRequest,
  CreatePortfolioFolderResponse,
  GetPortfolioFoldersQuery,
  GetPortfolioFoldersResponse,
  UpdatePortfolioFolderRequest,
  UpdatePortfolioFolderResponse,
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

