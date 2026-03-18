import api from "../auth/api";
import type { GetMomentumRankResponse } from "./momentum-rank.type";

// Get momentum rank by symbol
export const getMomentumRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetMomentumRankResponse> => {
  const response = await api.get<GetMomentumRankResponse>(
    `/momentum-rank/${symbol}`,
    {
      headers: tabAccessToken
        ? { "X-Tab-Access-Token": tabAccessToken }
        : undefined,
    }
  );
  return response.data;
};

