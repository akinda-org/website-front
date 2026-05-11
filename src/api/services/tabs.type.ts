export type TabType =
  | "akinda_ranking"
  | "valuation"
  | "analytic_rating"
  | "swot_analyses"
  | "summary"
  | "financials"
  | "ownership"
  | "earnings"
  | "dividends"
  | "peers";

export interface TrackTabAccessResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    limit: number;
    remaining: number;
    used: number;
  };
}
