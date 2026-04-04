import api from "../auth/api";
import type { GetLiquidityRankResponse } from "./liquidity-rank.type";

// Get liquidity rank by symbol
export const getLiquidityRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetLiquidityRankResponse> => {
  const response = await api.get<GetLiquidityRankResponse>(
    `/liquidity-rank/${symbol}`,
    {
      headers: tabAccessToken
        ? { "X-Tab-Access-Token": tabAccessToken }
        : undefined,
    }
  );
  return response.data;
};

