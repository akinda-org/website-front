import { useQuery } from "@tanstack/react-query";
import { getFinancialStrengthRank } from "./financial-strength-rank.api";

// Query keys
export const financialStrengthRankKeys = {
  all: ["financial-strength-rank"] as const,
  detail: (symbol: string) =>
    [...financialStrengthRankKeys.all, symbol] as const,
};

// Get financial strength rank by symbol query
export const useFinancialStrengthRank = (
  symbol: string,
  options?: { tabAccessToken?: string }
) => {
  const { tabAccessToken } = options ?? {};
  return useQuery({
    queryKey: financialStrengthRankKeys.detail(symbol),
    queryFn: () => getFinancialStrengthRank(symbol, tabAccessToken),
    enabled:
      !!symbol &&
      (tabAccessToken === undefined || !!tabAccessToken),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

