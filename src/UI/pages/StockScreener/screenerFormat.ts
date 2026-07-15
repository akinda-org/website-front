export const formatPrice = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "-";
  }
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "-";
  }
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
};

import { formatNumberWithSuffix } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

export const formatMarketCap = (value: number | null | undefined): string =>
  formatNumberWithSuffix(value) || "-";

export const formatCompact = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "-";
  }
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
};

export const percentColor = (value: number | null | undefined): string | undefined => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return undefined;
  }
  if (value > 0) return "#10B981";
  if (value < 0) return "#EF4444";
  return undefined;
};

export const ratingColor = (value: number | null | undefined): string | undefined => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return undefined;
  }
  if (value >= 7) return "#10B981";
  if (value <= 3) return "#EF4444";
  return "var(--app-text)";
};
