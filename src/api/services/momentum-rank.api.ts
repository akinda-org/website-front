import api from "../auth/api";
import type { GetMomentumRankResponse } from "./momentum-rank.type";

// Get momentum rank by symbol
export const getMomentumRank = async (
  symbol: string
): Promise<GetMomentumRankResponse> => {
  const response = await api.get<GetMomentumRankResponse>(
    `/momentum-rank/${symbol}`
  );
  return response.data;
};

