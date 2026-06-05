import type { StockScreenerRow } from "../../../api/services/stock-screener.type";
import {
  CLIENT_FILTER_FIELDS,
  RANGE_BUCKET_FIELDS,
  type ScreenerFilterFieldKey,
  type ScreenerFilterValues,
} from "./screenerFilterFields";
import {
  getDescriptiveRangeBounds,
  matchesDescriptiveRange,
} from "./screenerDescriptiveBounds";
import {
  PERCENT_FILTER_FIELDS,
  RATIO_FILTER_FIELDS,
} from "./screenerFilterOptionPresets";

const FILTER_METRIC: Record<
  ScreenerFilterFieldKey,
  (row: StockScreenerRow) => number | null
> = {
  market_cap: (r) => r.marketCap,
  volume: (r) => r.volume,
  avg_volume: (r) => r.averageVolume,
  shares_out: (r) => r.sharesOutstanding,
  float: (r) => r.floatShares,
  price: (r) => r.price,
  halal_rating: (r) => r.halalRating,
  akinda_ranking: (r) => r.rankingScore,
  profitability: (r) => r.profitabilityScore,
  liquidity: (r) => r.liquidityScore,
  financial_strength: (r) => r.financialStrengthScore,
  value: (r) => r.valueScore,
  growth: (r) => r.growthScore,
  momentum: (r) => r.momentumScore,
  pe: (r) => r.pe,
  p_cash: (r) => r.pCash,
  roe: (r) => r.roe,
  quick_ratio: (r) => r.quickRatio,
  impure_ratio: (r) => r.impureRatio,
  forward_pe: (r) => r.forwardPe,
  p_free_cash_flow: (r) => r.pFreeCashFlow,
  roa: (r) => r.roa,
  current_ratio: (r) => r.currentRatio,
  peg: (r) => r.peg,
  dividend_yield: (r) => r.dividendYield,
  gross_margin: (r) => r.grossMargin,
  payout_ratio: (r) => r.payoutRatio,
  ps: (r) => r.ps,
  eps_growth_this_year: (r) => r.epsGrowthThisYear,
  profit_margin: (r) => r.profitMargin,
  debt_ratio: (r) => r.debtRatio,
  pb: (r) => r.pb,
  eps_growth_next_year: (r) => r.epsGrowthNextYear,
  oper_margin: (r) => r.operMargin,
  liquidity_ratio: (r) => r.liquidityRatio,
  rsi_14: (r) => r.rsi14,
  beta: (r) => r.beta,
  change_perc: (r) => r.changePercentage,
  gap_perc: (r) => r.gapPerc,
  relative_volume: (r) => r.relativeVolume,
  perf_week: (r) => r.perfWeek,
  perf_month: (r) => r.perfMonth,
  perf_ytd: (r) => r.perfYtd,
  perf_year: (r) => r.perfYear,
  sector: () => null,
  industry: () => null,
};

const meetsMinThreshold = (
  value: number | null | undefined,
  minRaw: string,
): boolean => {
  if (!minRaw) return true;
  const min = Number(minRaw);
  if (!Number.isFinite(min)) return true;
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return false;
  }
  return value >= min;
};

const parseOverUnderKey = (
  key: string,
): { type: "over" | "under" | "positive" | "negative"; value: number } | null => {
  if (key === "positive") return { type: "positive", value: 0 };
  if (key === "negative") return { type: "negative", value: 0 };
  if (key.startsWith("o")) {
    const value = Number(key.slice(1));
    return Number.isFinite(value) ? { type: "over", value } : null;
  }
  if (key.startsWith("u")) {
    const value = Number(key.slice(1));
    return Number.isFinite(value) ? { type: "under", value } : null;
  }
  return null;
};

const meetsPercentOrRatioFilter = (
  value: number | null | undefined,
  selected: string,
): boolean => {
  const parsed = parseOverUnderKey(selected);
  if (!parsed) return meetsMinThreshold(value, selected);

  if (value === null || value === undefined || !Number.isFinite(value)) {
    return false;
  }

  switch (parsed.type) {
    case "positive":
      return value > 0;
    case "negative":
      return value < 0;
    case "over":
      return value >= parsed.value;
    case "under":
      return value < parsed.value;
    default:
      return true;
  }
};

const applyRangeFilter = (
  row: StockScreenerRow,
  field: ScreenerFilterFieldKey,
  value: string,
): boolean => {
  const bounds = getDescriptiveRangeBounds(field, value);
  if (!bounds) return true;
  const metric = FILTER_METRIC[field](row);
  return matchesDescriptiveRange(metric, bounds);
};

const applyMetricFilter = (
  row: StockScreenerRow,
  field: ScreenerFilterFieldKey,
  selected: string,
): boolean => {
  const metric = FILTER_METRIC[field](row);

  if (PERCENT_FILTER_FIELDS.includes(field) || field === "rsi_14") {
    return meetsPercentOrRatioFilter(metric, selected);
  }

  if (RATIO_FILTER_FIELDS.includes(field)) {
    return meetsPercentOrRatioFilter(metric, selected);
  }

  return meetsMinThreshold(metric, selected);
};

export const hasClientOnlyFilters = (filters: ScreenerFilterValues): boolean =>
  CLIENT_FILTER_FIELDS.some((key) => Boolean(filters[key]));

export const applyScreenerClientFilters = (
  rows: StockScreenerRow[],
  filters: ScreenerFilterValues,
): StockScreenerRow[] => {
  if (!hasClientOnlyFilters(filters)) return rows;

  return rows.filter((row) => {
    for (const field of CLIENT_FILTER_FIELDS) {
      const selected = filters[field];
      if (!selected) continue;

      if (RANGE_BUCKET_FIELDS.includes(field)) {
        if (!applyRangeFilter(row, field, selected)) return false;
        continue;
      }

      if (!applyMetricFilter(row, field, selected)) return false;
    }

    return true;
  });
};
