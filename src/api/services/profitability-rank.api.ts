import api from "../auth/api";
import type { GetProfitabilityRankResponse } from "./profitability-rank.type";

// Get profitability rank by symbol
export const getProfitabilityRank = async (
  symbol: string
): Promise<GetProfitabilityRankResponse> => {
  const response = await api.get<GetProfitabilityRankResponse>(
    `/profitability-rank/${symbol}`
  );
  return response.data;
};


