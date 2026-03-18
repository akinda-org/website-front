import { useQuery } from "@tanstack/react-query";
import { getMomentumRank } from "./momentum-rank.api";

// Query keys
export const momentumRankKeys = {
  all: ["momentum-rank"] as const,
  detail: (symbol: string) => [...momentumRankKeys.all, symbol] as const,
};

// Get momentum rank by symbol query
export const useMomentumRank = (
  symbol: string,
  options?: { tabAccessToken?: string }
) => {
  const { tabAccessToken } = options ?? {};
  return useQuery({
    queryKey: momentumRankKeys.detail(symbol),
    queryFn: () => getMomentumRank(symbol, tabAccessToken),
    enabled:
      !!symbol &&
      (tabAccessToken === undefined || !!tabAccessToken),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

