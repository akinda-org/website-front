import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getShariahScreening } from "./shariah-screening.api";
import type { ShariahScreeningResponse } from "./shariah-screening.type";

export const shariahScreeningKeys = {
  all: ["shariah-screening"] as const,
  detail: (ticker: string) =>
    [...shariahScreeningKeys.all, ticker.toLowerCase()] as const,
};

export const useShariahScreening = (
  ticker: string,
  options?: Omit<
    UseQueryOptions<ShariahScreeningResponse, Error>,
    "queryKey" | "queryFn"
  >,
) => {
  return useQuery({
    queryKey: shariahScreeningKeys.detail(ticker),
    queryFn: () => getShariahScreening(ticker),
    enabled: (options?.enabled ?? true) && Boolean(ticker?.trim()),
    ...options,
  });
};
