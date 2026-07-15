import { publicApi } from "../publicApi";
import { getStockScreenerAuthToken } from "./stock-screener.auth";
import { normalizeStockScreenerResponse } from "./stock-screener.normalize";
import type {
  StockScreenerQuery,
  StockScreenerResponse,
} from "./stock-screener.type";

const buildParams = (
  query: StockScreenerQuery,
): Record<string, string | number | boolean> => {
  const params: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    if (key === "tab") continue;
    if (typeof value === "boolean") {
      params[key] = value;
      continue;
    }
    params[key] = value;
  }

  return params;
};

export const getStockScreener = async (
  query: StockScreenerQuery = {},
  options?: { signal?: AbortSignal },
): Promise<StockScreenerResponse> => {
  const token = getStockScreenerAuthToken();
  const response = await publicApi.get<unknown>("/stock-analyses/screener", {
    params: buildParams(query),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    signal: options?.signal,
  });

  return normalizeStockScreenerResponse(response.data, {
    page: query.page,
    limit: query.limit,
  });
};
