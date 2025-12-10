import api from "../auth/api";
import type {
  GetTopHalalStocksQuery,
  GetTopHalalStocksResponse,
} from "./top-halal-stocks.type";

export const getTopHalalStocks = async (
  query: GetTopHalalStocksQuery = {}
): Promise<GetTopHalalStocksResponse> => {
  const params: Record<string, string | number> = {
    limit: query.limit ?? 10,
    offset: query.offset ?? 0,
  };

  if (query.sector) {
    params.sector = query.sector;
  }

  const response = await api.get<GetTopHalalStocksResponse>(
    "/top-halal-stocks",
    {
      params,
    }
  );
  return response.data;
};
