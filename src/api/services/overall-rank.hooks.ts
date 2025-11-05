import { useQuery } from "@tanstack/react-query";
import { getOverallRank } from "./overall-rank.api";

// Query keys
export const overallRankKeys = {
  all: ["overall-rank"] as const,
  detail: (symbol: string) => [...overallRankKeys.all, symbol] as const,
};

// Get overall rank by symbol query
export const useOverallRank = (symbol: string) => {
  return useQuery({
    queryKey: overallRankKeys.detail(symbol),
    queryFn: () => getOverallRank(symbol),
    enabled: !!symbol, // Only run if symbol is truthy
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

