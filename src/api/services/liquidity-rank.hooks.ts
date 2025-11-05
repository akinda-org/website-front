import { useQuery } from "@tanstack/react-query";
import { getLiquidityRank } from "./liquidity-rank.api";

// Query keys
export const liquidityRankKeys = {
  all: ["liquidity-rank"] as const,
  detail: (symbol: string) => [...liquidityRankKeys.all, symbol] as const,
};

// Get liquidity rank by symbol query
export const useLiquidityRank = (symbol: string) => {
  return useQuery({
    queryKey: liquidityRankKeys.detail(symbol),
    queryFn: () => getLiquidityRank(symbol),
    enabled: !!symbol, // Only run if symbol is truthy
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

