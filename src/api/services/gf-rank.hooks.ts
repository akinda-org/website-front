import { useQuery } from "@tanstack/react-query";
import { getGFRank } from "./gf-rank.api";

// Query keys
export const gfRankKeys = {
  all: ["gf-rank"] as const,
  detail: (symbol: string) => [...gfRankKeys.all, symbol] as const,
};

// Get GF rank by symbol query
export const useGFRank = (
  symbol: string,
  options?: { tabAccessToken?: string }
) => {
  const { tabAccessToken } = options ?? {};
  return useQuery({
    queryKey: gfRankKeys.detail(symbol),
    queryFn: () => getGFRank(symbol, tabAccessToken),
    enabled:
      !!symbol &&
      (tabAccessToken === undefined || !!tabAccessToken),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

