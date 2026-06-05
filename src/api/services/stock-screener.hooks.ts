import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getStockScreener } from "./stock-screener.api";
import { getFeaturedScreenerStocks } from "./stock-screener.featured";
import type { StockScreenerQuery, StockScreenerResponse } from "./stock-screener.type";

export const stockScreenerKeys = {
  all: ["stock-screener"] as const,
  list: (query: StockScreenerQuery) =>
    [...stockScreenerKeys.all, query] as const,
  featuredDefault: () => [...stockScreenerKeys.all, "featured-default"] as const,
};

export const useStockScreener = (
  query: StockScreenerQuery,
  options?: Omit<
    UseQueryOptions<StockScreenerResponse, Error>,
    "queryKey" | "queryFn"
  >,
) => {
  return useQuery({
    queryKey: stockScreenerKeys.list(query),
    queryFn: () => getStockScreener(query),
    staleTime: 60_000,
    ...options,
  });
};

export const useFeaturedScreenerDefault = (
  options?: Omit<
    UseQueryOptions<StockScreenerResponse, Error>,
    "queryKey" | "queryFn"
  >,
) => {
  return useQuery({
    queryKey: stockScreenerKeys.featuredDefault(),
    queryFn: () => getFeaturedScreenerStocks(),
    staleTime: 5 * 60_000,
    ...options,
  });
};
