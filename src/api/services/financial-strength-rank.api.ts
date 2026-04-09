import api from "../auth/api";
import type { GetFinancialStrengthRankResponse } from "./financial-strength-rank.type";

// Get financial strength rank by symbol
export const getFinancialStrengthRank = async (
  symbol: string,
  tabAccessToken?: string
): Promise<GetFinancialStrengthRankResponse> => {
  const response = await api.get<GetFinancialStrengthRankResponse>(
    `/financial-strength-rank/${symbol}`,
    {
      headers: tabAccessToken
        ? { "X-Tab-Access-Token": tabAccessToken }
        : undefined,
    }
  );
  return response.data;
};

