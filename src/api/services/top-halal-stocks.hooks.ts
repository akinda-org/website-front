import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getTopHalalStocks } from "./top-halal-stocks.api";
import type {
  GetTopHalalStocksQuery,
  GetTopHalalStocksResponse,
} from "./top-halal-stocks.type";

// Query keys
export const topHalalStocksKeys = {
  all: ["top-halal-stocks"] as const,
  list: (query: GetTopHalalStocksQuery) =>
    [...topHalalStocksKeys.all, "list", query] as const,
};

export const useTopHalalStocks = (
  query: GetTopHalalStocksQuery = {},
  options?: Omit<
    UseQueryOptions<GetTopHalalStocksResponse, Error>,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: topHalalStocksKeys.list(query),
    queryFn: () => getTopHalalStocks(query),
    ...options,
  });
};


