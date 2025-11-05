import api from "../auth/api";
import type { GetOverallRankResponse } from "./overall-rank.type";

// Get overall rank by symbol
export const getOverallRank = async (
  symbol: string
): Promise<GetOverallRankResponse> => {
  const response = await api.get<GetOverallRankResponse>(
    `/overall-rank/${symbol}`
  );
  return response.data;
};

