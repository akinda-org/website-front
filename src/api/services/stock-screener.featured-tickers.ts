/**
 * Famous mega-cap tickers shown on first load (all screened as HALAL in Akinda).
 * Excludes household names that are Doubtful/Not Halal (e.g. MSFT, AMZN, GOOGL, META).
 */
export const DEFAULT_FEATURED_TICKERS = [
  "AAPL",
  "NVDA",
  "TSLA",
  "AVGO",
  "AMD",
  "QCOM",
  "TXN",
  "WMT",
  "HD",
  "KO",
  "NKE",
  "PG",
  "SBUX",
  "JNJ",
  "LLY",
  "ABBV",
  "MRK",
  "V",
  "MA",
  "XOM",
] as const;

const FEATURED_SET = new Set<string>(DEFAULT_FEATURED_TICKERS);

export const isFeaturedTicker = (symbol: string): boolean =>
  FEATURED_SET.has(symbol.trim().toUpperCase());
