import { useQuery } from "@tanstack/react-query";
import { getGrowthRank } from "./growth-rank.api";

// Query keys
export const growthRankKeys = {
  all: ["growth-rank"] as const,
  detail: (symbol: string) => [...growthRankKeys.all, symbol] as const,
};

// Get growth rank by symbol query
export const useGrowthRank = (
  symbol: string,
  options?: { tabAccessToken?: string }
) => {
  const { tabAccessToken } = options ?? {};
  return useQuery({
    queryKey: growthRankKeys.detail(symbol),
    queryFn: () => getGrowthRank(symbol, tabAccessToken),
    enabled:
      !!symbol &&
      (tabAccessToken === undefined || !!tabAccessToken),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

