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
  data: Record<string, unknown>;
  error: string;
  message: string;
  success: boolean;
}
