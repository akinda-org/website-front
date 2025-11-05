// Liquidity Rank types

export interface LiquidityRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetLiquidityRankResponse {
  success: boolean;
  message: string;
  data: LiquidityRankItem[];
}

