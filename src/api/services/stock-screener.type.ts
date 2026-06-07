export type ScreenerFilterTab = "descriptive" | "fundamental" | "technical" | "all";

export type ScreenerViewTab =
  | "core"
  | "valuation"
  | "profitability"
  | "growth"
  | "performance"
  | "technical"
  | "dividends";

export interface StockScreenerQuery {
  page?: number;
  limit?: number;
  tab?: ScreenerFilterTab;
  sector?: string;
  industry?: string;
  market_cap?: string;
  volume?: string;
  avg_volume?: string;
  shares_out?: string;
  float?: string;
  price?: string;
  halal_rating?: string;
  akinda_ranking?: string;
  profitability?: string;
  liquidity?: string;
  financial_strength?: string;
  value?: string;
  growth?: string;
  momentum?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface StockScreenerRowScores {
  halalRating: number | null;
  rankingScore: number | null;
  profitabilityScore: number | null;
  liquidityScore: number | null;
  financialStrengthScore: number | null;
  valueScore: number | null;
  growthScore: number | null;
  momentumScore: number | null;
  averageVolume: number | null;
  sharesOutstanding: number | null;
  floatShares: number | null;
}

export interface StockScreenerFundamentals {
  pe: number | null;
  pCash: number | null;
  roe: number | null;
  quickRatio: number | null;
  impureRatio: number | null;
  forwardPe: number | null;
  pFreeCashFlow: number | null;
  roa: number | null;
  currentRatio: number | null;
  peg: number | null;
  dividendYield: number | null;
  grossMargin: number | null;
  payoutRatio: number | null;
  ps: number | null;
  epsGrowthThisYear: number | null;
  profitMargin: number | null;
  debtRatio: number | null;
  pb: number | null;
  epsGrowthNextYear: number | null;
  operMargin: number | null;
  liquidityRatio: number | null;
  rsi14: number | null;
  beta: number | null;
  gapPerc: number | null;
  relativeVolume: number | null;
  perfWeek: number | null;
  perfMonth: number | null;
  perfYtd: number | null;
  perfYear: number | null;
}

export interface StockScreenerRow
  extends StockScreenerRowScores,
    StockScreenerFundamentals {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  country: string;
  exchange: string;
  halalStatus: string;
  price: number | null;
  changePercentage: number | null;
  volume: number | null;
  marketCap: number | null;
  priceTarget: number | null;
  week52High: number | null;
  week52Low: number | null;
  rating: number | null;
  logoURL?: string;
  /** Alias for `pe` (table valuation column). */
  peRatio?: number | null;
}

export interface ScreenerFilterOption {
  value: string;
  label: string;
}

export interface ScreenerFilterOptions {
  sector?: ScreenerFilterOption[];
  industry?: ScreenerFilterOption[];
  market_cap?: ScreenerFilterOption[];
  volume?: ScreenerFilterOption[];
  avg_volume?: ScreenerFilterOption[];
  shares_out?: ScreenerFilterOption[];
  float?: ScreenerFilterOption[];
  price?: ScreenerFilterOption[];
  halal_rating?: ScreenerFilterOption[];
  akinda_ranking?: ScreenerFilterOption[];
  profitability?: ScreenerFilterOption[];
  liquidity?: ScreenerFilterOption[];
  financial_strength?: ScreenerFilterOption[];
  value?: ScreenerFilterOption[];
  growth?: ScreenerFilterOption[];
  momentum?: ScreenerFilterOption[];
  [key: string]: ScreenerFilterOption[] | undefined;
}

export interface StockScreenerPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface StockScreenerResponse {
  data: StockScreenerRow[];
  pagination: StockScreenerPagination;
  filterOptions?: ScreenerFilterOptions;
  message?: string;
}
