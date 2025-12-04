import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";

// Helper function to parse numeric values for sorting
export const parseNumericValue = (
  value: string | number | undefined
): number => {
  if (typeof value === "number") return value;
  if (!value || value === "-") return 0;

  // Remove currency symbols, commas, and common suffixes (T, B, M, K)
  const cleaned = String(value)
    .replace(/[$,\s]/g, "")
    .replace(/[Tt]rillion?/i, "000000000000")
    .replace(/[Bb]illion?/i, "000000000")
    .replace(/[Mm]illion?/i, "000000")
    .replace(/[Kk]?/i, "");

  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

export type ExtendedStockAnalysis = StockAnalysis & {
  key: string;
  symbol?: string;
  companyName?: string;
  country?: string;
  marketCap?: string | number;
  pe?: string | number;
  price?: string | number;
  targetConsensus?: string | number;
  change?: string | number;
  consensus?: string;
  grade?: string;
  ranking?: string | number;
  halal_status?: string;
};

// Sorters
export const sortByMarketCap = (
  a: ExtendedStockAnalysis,
  b: ExtendedStockAnalysis
): number => {
  const aValue = parseNumericValue(a.marketCap || a.market_cap);
  const bValue = parseNumericValue(b.marketCap || b.market_cap);
  return aValue - bValue;
};

export const sortByPrice = (
  a: ExtendedStockAnalysis,
  b: ExtendedStockAnalysis
): number => {
  const aValue = parseNumericValue(a.price);
  const bValue = parseNumericValue(b.price);
  return aValue - bValue;
};

export const sortByRating = (
  a: ExtendedStockAnalysis,
  b: ExtendedStockAnalysis
): number => {
  const aRating = a.consensus || a.grade || a.signal || "";
  const bRating = b.consensus || b.grade || b.signal || "";
  return aRating.localeCompare(bRating);
};

export const sortByRanking = (
  a: ExtendedStockAnalysis,
  b: ExtendedStockAnalysis
): number => {
  const aValue = parseNumericValue(a.ranking);
  const bValue = parseNumericValue(b.ranking);
  return aValue - bValue;
};
