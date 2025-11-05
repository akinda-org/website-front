import api from "../auth/api";
import type { GetGFRankResponse } from "./gf-rank.type";

// Get GF rank by symbol
export const getGFRank = async (
  symbol: string
): Promise<GetGFRankResponse> => {
  const response = await api.get<GetGFRankResponse>(`/gf-rank/${symbol}`);
  return response.data;
};

