import { useQuery } from "@tanstack/react-query";
import { getGrowthRank } from "./growth-rank.api";

// Query keys
export const growthRankKeys = {
  all: ["growth-rank"] as const,
  detail: (symbol: string) => [...growthRankKeys.all, symbol] as const,
};

// Get growth rank by symbol query
export const useGrowthRank = (symbol: string) => {
  return useQuery({
    queryKey: growthRankKeys.detail(symbol),
    queryFn: () => getGrowthRank(symbol),
    enabled: !!symbol, // Only run if symbol is truthy
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

