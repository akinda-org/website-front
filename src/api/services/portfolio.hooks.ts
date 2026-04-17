import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPortfolioFolder,
  createPortfolioStock,
  deletePortfolioFolder,
  deletePortfolioStock,
  getPortfolioAnalytics,
  getPortfolioFolders,
  getPortfolioStocks,
  getPublicPortfolio,
  updatePortfolioAccess,
  updatePortfolioFolder,
  updatePortfolioStock,
} from "./portfolio.api";
import type {
  CreatePortfolioFolderRequest,
  CreatePortfolioStockRequest,
  GetPortfolioFoldersQuery,
  GetPortfolioStocksQuery,
  UpdatePortfolioAccessRequest,
  UpdatePortfolioFolderRequest,
  GetPublicPortfolioQuery,
  UpdatePortfolioStockRequest,
} from "./portfolio.type";

export const portfolioKeys = {
  all: ["portfolio"] as const,
  folders: () => [...portfolioKeys.all, "folders"] as const,
  folderList: (query: GetPortfolioFoldersQuery) =>
    [...portfolioKeys.folders(), query] as const,
  stocks: () => [...portfolioKeys.all, "stocks"] as const,
  stockList: (query: GetPortfolioStocksQuery) =>
    [...portfolioKeys.stocks(), query] as const,
  analytics: (portfolioId: string) =>
    [...portfolioKeys.all, "analytics", portfolioId] as const,
};

export const usePortfolioFolders = (
  query: GetPortfolioFoldersQuery = {},
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: portfolioKeys.folderList(query),
    queryFn: () => getPortfolioFolders(query),
    enabled: options?.enabled !== false,
  });
};

export const usePortfolioStocks = (
  query: GetPortfolioStocksQuery,
  enabled = true
) => {
  return useQuery({
    queryKey: portfolioKeys.stockList(query),
    queryFn: () => getPortfolioStocks(query),
    enabled,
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

export const useCreatePortfolioStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePortfolioStockRequest) =>
      createPortfolioStock(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.stockList({
          folder_id: variables.folder_id,
          page: undefined,
          limit: undefined,
          filter: undefined,
          field: undefined,
        }),
      });
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.stocks(),
      });
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.analytics(variables.folder_id),
      });
    },
  });
};

export const useUpdatePortfolioStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePortfolioStockRequest) =>
      updatePortfolioStock(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.stocks(),
      });
      queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey.includes("stocks") &&
          query.queryKey.some(
            (item) =>
              typeof item === "object" &&
              item !== null &&
              "folder_id" in item &&
              (item as GetPortfolioStocksQuery).folder_id !== undefined
          ),
      });
    },
  });
};

export const useDeletePortfolioStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { id: string; folder_id?: string }) =>
      deletePortfolioStock(payload.id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.stocks(),
      });
      if (variables.folder_id) {
        queryClient.invalidateQueries({
          queryKey: portfolioKeys.stockList({
            folder_id: variables.folder_id,
            page: undefined,
            limit: undefined,
            filter: undefined,
            field: undefined,
          }),
        });
        queryClient.invalidateQueries({
          queryKey: portfolioKeys.analytics(variables.folder_id),
        });
      }
    },
  });
};

export const usePortfolioAnalytics = (portfolioId: string | undefined) => {
  return useQuery({
    queryKey: portfolioKeys.analytics(portfolioId || ""),
    queryFn: () => getPortfolioAnalytics(portfolioId!),
    enabled: !!portfolioId,
  });
};

export const useUpdatePortfolioAccess = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePortfolioAccessRequest) =>
      updatePortfolioAccess(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.folders(),
      });
    },
  });
};

export const usePublicPortfolio = (
  hash: string | undefined,
  query?: GetPublicPortfolioQuery
) => {
  return useQuery({
    queryKey: ["public-portfolio", hash, query],
    queryFn: () => getPublicPortfolio(hash!, query),
    enabled: !!hash,
  });
};
