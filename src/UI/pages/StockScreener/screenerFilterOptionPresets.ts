import type { TFunction } from "i18next";
import type { ScreenerFilterOption } from "../../../api/services/stock-screener.type";
import type { ScreenerFilterFieldKey } from "./screenerFilterFields";
import {
  DESCRIPTIVE_RANGE_OPTION_KEYS,
  isDescriptiveRangeField,
} from "./screenerDescriptiveBounds";
import {
  getCompactDescriptiveLabel,
  getCompactThresholdLabel,
} from "./screenerOptionLabels";

export const SCORE_FILTER_FIELDS: ScreenerFilterFieldKey[] = [
  "halal_rating",
  "akinda_ranking",
  "profitability",
  "liquidity",
  "financial_strength",
  "value",
  "growth",
  "momentum",
];

export const PERCENT_FILTER_FIELDS: ScreenerFilterFieldKey[] = [
  "gross_margin",
  "profit_margin",
  "oper_margin",
  "dividend_yield",
  "payout_ratio",
  "debt_ratio",
  "change_perc",
  "gap_perc",
  "perf_week",
  "perf_month",
  "perf_ytd",
  "perf_year",
  "eps_growth_this_year",
  "eps_growth_next_year",
  "impure_ratio",
  "roe",
  "roa",
];

export const RATIO_FILTER_FIELDS: ScreenerFilterFieldKey[] = [
  "pe",
  "forward_pe",
  "pb",
  "ps",
  "peg",
  "p_cash",
  "p_free_cash_flow",
  "quick_ratio",
  "current_ratio",
  "liquidity_ratio",
  "beta",
  "relative_volume",
];

const PERCENT_THRESHOLDS = [
  "positive",
  "negative",
  "o90",
  "o80",
  "o70",
  "o60",
  "o50",
  "o40",
  "o30",
  "o20",
  "o10",
  "o5",
  "u10",
  "u5",
] as const;

const RATIO_THRESHOLDS = [
  "u5",
  "u10",
  "u15",
  "u20",
  "o5",
  "o10",
  "o15",
  "o20",
  "o25",
  "o30",
  "o50",
] as const;

const RSI_THRESHOLDS = [
  "o80",
  "o70",
  "o60",
  "o50",
  "o40",
  "o30",
  "o20",
  "u20",
  "u30",
  "u40",
] as const;

const withAny = (anyLabel: string, options: ScreenerFilterOption[]): ScreenerFilterOption[] => [
  { value: "", label: anyLabel },
  ...options,
];

export const getDescriptiveRangeOptionsForField = (
  field: ScreenerFilterFieldKey,
  t: TFunction,
  anyLabel: string,
): ScreenerFilterOption[] | null => {
  if (!isDescriptiveRangeField(field)) return null;

  const keys = DESCRIPTIVE_RANGE_OPTION_KEYS[field];
  const p = `pages.stockScreener.filters.descriptive.${field}.`;

  return withAny(
    anyLabel,
    keys.map((key) => ({
      value: key,
      label: getCompactDescriptiveLabel(key, field) ?? t(`${p}${key}`),
    })),
  );
};

export const getScreenerFilterOptionsForField = (
  field: ScreenerFilterFieldKey,
  t: TFunction,
  anyLabel: string,
): ScreenerFilterOption[] | null => {
  const descriptive = getDescriptiveRangeOptionsForField(field, t, anyLabel);
  if (descriptive) return descriptive;

  if (SCORE_FILTER_FIELDS.includes(field)) {
    return withAny(
      anyLabel,
      Array.from({ length: 10 }, (_, i) => {
        const score = String(10 - i);
        return { value: score, label: `${score}+` };
      }),
    );
  }

  if (PERCENT_FILTER_FIELDS.includes(field)) {
    return withAny(
      anyLabel,
      PERCENT_THRESHOLDS.map((key) => ({
        value: key,
        label: getCompactThresholdLabel(key, "percent"),
      })),
    );
  }

  if (RATIO_FILTER_FIELDS.includes(field)) {
    return withAny(
      anyLabel,
      RATIO_THRESHOLDS.map((key) => ({
        value: key,
        label: getCompactThresholdLabel(key, "ratio"),
      })),
    );
  }

  if (field === "rsi_14") {
    return withAny(
      anyLabel,
      RSI_THRESHOLDS.map((key) => ({
        value: key,
        label: getCompactThresholdLabel(key, "rsi"),
      })),
    );
  }

  return null;
};
