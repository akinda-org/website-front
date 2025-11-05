import { useQuery } from "@tanstack/react-query";
import { getDividendRank } from "./dividend-rank.api";

// Query keys
export const dividendRankKeys = {
  all: ["dividend-rank"] as const,
  detail: (symbol: string) => [...dividendRankKeys.all, symbol] as const,
};

// Get dividend rank by symbol query
export const useDividendRank = (symbol: string) => {
  return useQuery({
    queryKey: dividendRankKeys.detail(symbol),
    queryFn: () => getDividendRank(symbol),
    enabled: !!symbol, // Only run if symbol is truthy
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

