// Overall Rank types

export interface OverallRankItem {
  date: string;
  name: string;
  rating?: string;
  symbol: string;
  total_score?: number;
}

export interface GetOverallRankResponse {
  success: boolean;
  message: string;
  data: OverallRankItem[];
}

