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
  page?: number;
  sector?: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface GetTopHalalStocksResponse {
  data: TopHalalStockData[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}
