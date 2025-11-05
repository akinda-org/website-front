// Dividend Rank types

export interface DividendRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetDividendRankResponse {
  success: boolean;
  message: string;
  data: DividendRankItem[];
}

