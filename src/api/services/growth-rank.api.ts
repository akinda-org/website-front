import api from "../auth/api";
import type { GetGrowthRankResponse } from "./growth-rank.type";

// Get growth rank by symbol
export const getGrowthRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetGrowthRankResponse> => {
  const response = await api.get<GetGrowthRankResponse>(
    `/growth-rank/${symbol}`,
    {
      headers: tabAccessToken
        ? { "X-Tab-Access-Token": tabAccessToken }
        : undefined,
    }
  );
  return response.data;
};

