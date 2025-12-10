import type {
  FinancialAnalyticsCompanyProfile,
  FinancialAnalyticsGradeConsensus,
  FinancialAnalyticsPriceTargetConsensus,
  RankingScoreOverall,
} from "./financial-integration.type";

export interface TopHalalStockFinancialData {
  companyProfile?: FinancialAnalyticsCompanyProfile;
  gradeConsensus?: FinancialAnalyticsGradeConsensus;
  halal_status?: string;
  overallRank?: RankingScoreOverall;
  priceTargetConsensus?: FinancialAnalyticsPriceTargetConsensus;
  symbol?: string;
}

export interface TopHalalStockData {
  akinda_score: number;
  changePercentage: number;
  companyProfile: FinancialAnalyticsCompanyProfile;
  financialData?: TopHalalStockFinancialData;
  gradeConsensus?: FinancialAnalyticsGradeConsensus;
  halal_status: string;
  logoURL?: string;
  overallRank: RankingScoreOverall;
  priceChange: number;
  priceTargetConsensus?: FinancialAnalyticsPriceTargetConsensus;
  symbol: string;
}

export interface GetTopHalalStocksQuery {
  limit?: number;
  offset?: number;
  sector?: string;
}

export interface GetTopHalalStocksResponse {
  data: TopHalalStockData[];
  error: string;
  message: string;
  success: boolean;
}
