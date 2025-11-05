// Momentum Rank types

export interface MomentumRankItem {
  date: string;
  description?: string;
  final_score?: number;
  name: string;
  symbol: string;
  value?: string;
  rating?: string;
  total_score?: number;
}

export interface GetMomentumRankResponse {
  success: boolean;
  message: string;
  data: MomentumRankItem[];
}

