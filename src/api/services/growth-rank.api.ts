import api from "../auth/api";
import type { GetGrowthRankResponse } from "./growth-rank.type";

// Get growth rank by symbol
export const getGrowthRank = async (
  symbol: string
): Promise<GetGrowthRankResponse> => {
  const response = await api.get<GetGrowthRankResponse>(
    `/growth-rank/${symbol}`
  );
  return response.data;
};

