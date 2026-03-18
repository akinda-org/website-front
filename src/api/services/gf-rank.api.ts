import api from "../auth/api";
import type { GetGFRankResponse } from "./gf-rank.type";

// Get GF rank by symbol
export const getGFRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetGFRankResponse> => {
  const response = await api.get<GetGFRankResponse>(`/gf-rank/${symbol}`, {
    headers: tabAccessToken
      ? { "X-Tab-Access-Token": tabAccessToken }
      : undefined,
  });
  return response.data;
};

