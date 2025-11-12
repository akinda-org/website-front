import { useQuery } from "@tanstack/react-query";
import { getPortfolioFolders } from "./portfolio.api";
import type { GetPortfolioFoldersQuery } from "./portfolio.type";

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

