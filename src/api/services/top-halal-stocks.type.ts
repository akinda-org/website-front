import type {
  FinancialAnalyticsCompanyProfile,
  FinancialAnalyticsGradeConsensus,
  FinancialAnalyticsPriceTargetConsensus,
  RankingScoreOverall,
} from "./financial-integration.type";

export interface TopHalalStockFinancialData {
  changePercentage: number;
  companyProfile: FinancialAnalyticsCompanyProfile;
  gradeConsensus: FinancialAnalyticsGradeConsensus;
  halal_status: string;
  logoURL: string;
  overallRank: RankingScoreOverall;
  priceChange: number;
  priceTargetConsensus: FinancialAnalyticsPriceTargetConsensus;
  symbol: string;
}

export interface TopHalalStockData {
  akinda_score: number;
  financialData: TopHalalStockFinancialData;
  halal_status: string;
  logoURL: string;
  overallRank: RankingScoreOverall;
  symbol: string;
}

export interface GetTopHalalStocksQuery {
  limit?: number;
  offset?: number;
}

export interface GetTopHalalStocksResponse {
  data: TopHalalStockData[];
  error: string;
  message: string;
  success: boolean;
}


