// Financial Strength Rank types

export interface FinancialStrengthRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetFinancialStrengthRankResponse {
  success: boolean;
  message: string;
  data: FinancialStrengthRankItem[];
}

