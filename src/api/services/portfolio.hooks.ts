import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPortfolioFolder,
  deletePortfolioFolder,
  getPortfolioFolders,
  updatePortfolioFolder,
} from "./portfolio.api";
import type {
  CreatePortfolioFolderRequest,
  GetPortfolioFoldersQuery,
  UpdatePortfolioFolderRequest,
} from "./portfolio.type";

export const portfolioKeys = {
  all: ["portfolio"] as const,
  folders: () => [...portfolioKeys.all, "folders"] as const,
  folderList: (query: GetPortfolioFoldersQuery) =>
    [...portfolioKeys.folders(), query] as const,
};

export const usePortfolioFolders = (query: GetPortfolioFoldersQuery = {}) => {
  return useQuery({
    queryKey: portfolioKeys.folderList(query),
    queryFn: () => getPortfolioFolders(query),
  });
};

export const useCreatePortfolioFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePortfolioFolderRequest) =>
      createPortfolioFolder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.folders(),
      });
    },
  });
};

export const useUpdatePortfolioFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePortfolioFolderRequest) =>
      updatePortfolioFolder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.folders(),
      });
    },
  });
};

export const useDeletePortfolioFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePortfolioFolder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.folders(),
      });
    },
  });
};

