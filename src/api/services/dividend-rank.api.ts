import api from "../auth/api";
import type { GetDividendRankResponse } from "./dividend-rank.type";

// Get dividend rank by symbol
export const getDividendRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetDividendRankResponse> => {
  const response = await api.get<GetDividendRankResponse>(
    `/dividend-rank/${symbol}`,
    {
      headers: tabAccessToken
        ? { "X-Tab-Access-Token": tabAccessToken }
        : undefined,
    }
  );
  return response.data;
};

