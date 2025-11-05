// Profitability Rank types

export interface ProfitabilityRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetProfitabilityRankResponse {
  success: boolean;
  message: string;
  data: ProfitabilityRankItem[];
}


