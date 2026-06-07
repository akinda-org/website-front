import type { ScreenerFilterFieldKey } from "./screenerFilterFields";

export type DescriptiveRangeKey = string;

export type NumericBounds = { min?: number; max?: number };

const K = 1_000;
const M = 1_000_000;
const B = 1_000_000_000;

/** Finviz-style option keys per descriptive range field. */
export const DESCRIPTIVE_RANGE_OPTION_KEYS: Record<
  "market_cap" | "volume" | "avg_volume" | "shares_out" | "float" | "price",
  DescriptiveRangeKey[]
> = {
  market_cap: [
    "mega",
    "large",
    "mid",
    "small",
    "micro",
    "nano",
    "o1b",
    "o500m",
    "o100m",
    "o50m",
    "o10m",
    "u1b",
    "u100m",
    "u50m",
  ],
  volume: [
    "u50k",
    "u100k",
    "u500k",
    "u1m",
    "o50k",
    "o100k",
    "o500k",
    "o1m",
    "o2m",
    "o5m",
    "o10m",
    "o20m",
  ],
  avg_volume: [
    "u50k",
    "u100k",
    "u500k",
    "u1m",
    "o50k",
    "o100k",
    "o500k",
    "o1m",
    "o2m",
    "o5m",
    "o10m",
    "o20m",
  ],
  shares_out: [
    "u1m",
    "u5m",
    "u10m",
    "u20m",
    "o1m",
    "o5m",
    "o10m",
    "o20m",
    "o50m",
    "o100m",
    "o200m",
    "o500m",
    "o1b",
  ],
  float: [
    "u1m",
    "u5m",
    "u10m",
    "u20m",
    "o1m",
    "o5m",
    "o10m",
    "o20m",
    "o50m",
    "o100m",
    "o200m",
    "o500m",
    "o1b",
  ],
  price: [
    "u1",
    "u2",
    "u3",
    "u5",
    "u7",
    "u10",
    "u15",
    "u20",
    "u30",
    "u40",
    "u50",
    "o1",
    "o2",
    "o3",
    "o5",
    "o7",
    "o10",
    "o15",
    "o20",
    "o30",
    "o40",
    "o50",
    "o100",
    "r1_5",
    "r5_10",
    "r10_20",
    "r20_50",
    "r50_100",
  ],
};

const LEGACY_MARKET_CAP: Record<string, NumericBounds> = {
  under_1b: { max: B },
  "1b_10b": { min: B, max: 10 * B },
  "10b_50b": { min: 10 * B, max: 50 * B },
  over_50b: { min: 50 * B },
};

const MARKET_CAP_BOUNDS: Record<string, NumericBounds> = {
  mega: { min: 200 * B },
  large: { min: 10 * B, max: 200 * B },
  mid: { min: 2 * B, max: 10 * B },
  small: { min: 300 * M, max: 2 * B },
  micro: { min: 50 * M, max: 300 * M },
  nano: { max: 50 * M },
  o1b: { min: B },
  o500m: { min: 500 * M },
  o100m: { min: 100 * M },
  o50m: { min: 50 * M },
  o10m: { min: 10 * M },
  u1b: { max: B },
  u100m: { max: 100 * M },
  u50m: { max: 50 * M },
  ...LEGACY_MARKET_CAP,
};

const VOLUME_AVG_BOUNDS: Record<string, NumericBounds> = {
  u50k: { max: 50 * K },
  u100k: { max: 100 * K },
  u500k: { max: 500 * K },
  u1m: { max: M },
  o50k: { min: 50 * K },
  o100k: { min: 100 * K },
  o500k: { min: 500 * K },
  o1m: { min: M },
  o2m: { min: 2 * M },
  o5m: { min: 5 * M },
  o10m: { min: 10 * M },
  o20m: { min: 20 * M },
};

const SHARES_FLOAT_BOUNDS: Record<string, NumericBounds> = {
  u1m: { max: M },
  u5m: { max: 5 * M },
  u10m: { max: 10 * M },
  u20m: { max: 20 * M },
  o1m: { min: M },
  o5m: { min: 5 * M },
  o10m: { min: 10 * M },
  o20m: { min: 20 * M },
  o50m: { min: 50 * M },
  o100m: { min: 100 * M },
  o200m: { min: 200 * M },
  o500m: { min: 500 * M },
  o1b: { min: B },
};

const PRICE_BOUNDS: Record<string, NumericBounds> = {
  u1: { max: 1 },
  u2: { max: 2 },
  u3: { max: 3 },
  u5: { max: 5 },
  u7: { max: 7 },
  u10: { max: 10 },
  u15: { max: 15 },
  u20: { max: 20 },
  u30: { max: 30 },
  u40: { max: 40 },
  u50: { max: 50 },
  o1: { min: 1 },
  o2: { min: 2 },
  o3: { min: 3 },
  o5: { min: 5 },
  o7: { min: 7 },
  o10: { min: 10 },
  o15: { min: 15 },
  o20: { min: 20 },
  o30: { min: 30 },
  o40: { min: 40 },
  o50: { min: 50 },
  o100: { min: 100 },
  r1_5: { min: 1, max: 5 },
  r5_10: { min: 5, max: 10 },
  r10_20: { min: 10, max: 20 },
  r20_50: { min: 20, max: 50 },
  r50_100: { min: 50, max: 100 },
};

export const isDescriptiveRangeField = (
  field: ScreenerFilterFieldKey,
): field is keyof typeof DESCRIPTIVE_RANGE_OPTION_KEYS =>
  field in DESCRIPTIVE_RANGE_OPTION_KEYS;

export const getDescriptiveRangeBounds = (
  field: ScreenerFilterFieldKey,
  key: string,
): NumericBounds | null => {
  if (!key) return null;

  if (field === "market_cap") {
    return MARKET_CAP_BOUNDS[key] ?? null;
  }
  if (field === "volume" || field === "avg_volume") {
    return VOLUME_AVG_BOUNDS[key] ?? null;
  }
  if (field === "shares_out" || field === "float") {
    return SHARES_FLOAT_BOUNDS[key] ?? null;
  }
  if (field === "price") {
    return PRICE_BOUNDS[key] ?? null;
  }
  return null;
};

export const matchesDescriptiveRange = (
  value: number | null | undefined,
  bounds: NumericBounds,
): boolean => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return false;
  }
  if (bounds.min !== undefined && value < bounds.min) return false;
  if (bounds.max !== undefined && value > bounds.max) return false;
  return true;
};
