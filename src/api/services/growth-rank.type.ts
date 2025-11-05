// Growth Rank types

export interface GrowthRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetGrowthRankResponse {
  success: boolean;
  message: string;
  data: GrowthRankItem[];
}

