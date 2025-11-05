import { useQuery } from "@tanstack/react-query";
import { getProfitabilityRank } from "./profitability-rank.api";

// Query keys
export const profitabilityRankKeys = {
  all: ["profitability-rank"] as const,
  detail: (symbol: string) => [...profitabilityRankKeys.all, symbol] as const,
};

// Get profitability rank by symbol query
export const useProfitabilityRank = (symbol: string) => {
  return useQuery({
    queryKey: profitabilityRankKeys.detail(symbol),
    queryFn: () => getProfitabilityRank(symbol),
    enabled: !!symbol, // Only run if symbol is truthy
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};


