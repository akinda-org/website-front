import type {
  ScreenerFilterOption,
  ScreenerFilterOptions,
  StockScreenerResponse,
  StockScreenerRow,
} from "./stock-screener.type";
import {
  pickMarketCapDollars,
  normalizePercentMetric,
} from "./stock-screener.metrics";

const ANY = "";

const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
};

const toString = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const normalizeRow = (raw: Record<string, unknown>): StockScreenerRow => {
  const companyProfile = raw.companyProfile as Record<string, unknown> | undefined;
  const financial = raw.financialData as Record<string, unknown> | undefined;

  const symbol =
    toString(raw.symbol) ||
    toString(raw.ticker) ||
    toString(raw.ticket) ||
    "-";

  const companyName =
    toString(raw.company_name) ||
    toString(raw.companyName) ||
    toString(raw.company) ||
    toString(companyProfile?.companyName) ||
    symbol;

  const halalStatus =
    toString(raw.halal_status) ||
    toString(raw.halalStatus) ||
    toString(raw.status) ||
    toString(financial?.halal_status) ||
    "-";

  return {
    symbol,
    companyName,
    sector: toString(raw.sector) || toString(companyProfile?.sector),
    industry: toString(raw.industry) || toString(companyProfile?.industry),
    country: toString(raw.country) || toString(companyProfile?.country),
    exchange: toString(raw.exchange) || toString(companyProfile?.exchange),
    halalStatus,
    halalRating: toNumber(raw.halal_rating),
    rankingScore: toNumber(raw.ranking_score),
    profitabilityScore: toNumber(raw.profitability_score),
    liquidityScore: toNumber(raw.liquidity_score),
    financialStrengthScore: toNumber(raw.financial_strength_score),
    valueScore: toNumber(raw.value_score),
    growthScore: toNumber(raw.growth_score),
    momentumScore: toNumber(raw.momentum_score),
    averageVolume:
      toNumber(raw.average_volume) ?? toNumber(companyProfile?.averageVolume),
    sharesOutstanding: toNumber(raw.shares_outstanding),
    floatShares: toNumber(raw.float_shares),
    price:
      toNumber(raw.price) ??
      toNumber(raw.current_price) ??
      toNumber(companyProfile?.price),
    changePercentage: normalizePercentMetric(
      toNumber(raw.change_perc) ??
        toNumber(raw.change_percentage) ??
        toNumber(raw.changePercentage) ??
        toNumber(companyProfile?.changePercentage),
    ),
    volume:
      toNumber(raw.current_volume) ??
      toNumber(raw.volume) ??
      toNumber(companyProfile?.volume),
    marketCap: pickMarketCapDollars([
      toNumber(companyProfile?.marketCap),
      toNumber(companyProfile?.market_cap),
      toNumber(raw.market_cap),
      toNumber(raw.marketCap),
      toNumber(financial?.marketCap),
      toNumber(financial?.market_cap),
    ]),
    priceTarget:
      toNumber(raw.price_target) ??
      toNumber(raw.target_price) ??
      toNumber(raw.priceTarget),
    week52High:
      toNumber(raw.high_52w) ??
      toNumber(raw.week_52_high) ??
      toNumber(raw.fifty_two_week_high) ??
      toNumber(raw.week52High),
    week52Low:
      toNumber(raw.low_52w) ??
      toNumber(raw.week_52_low) ??
      toNumber(raw.fifty_two_week_low) ??
      toNumber(raw.week52Low),
    rating:
      toNumber(raw.halal_rating) ??
      toNumber(raw.ranking_score) ??
      toNumber(raw.akinda_score) ??
      toNumber(raw.rating) ??
      toNumber(raw.akinda_ranking),
    logoURL:
      toString(raw.logoURL) ||
      toString(raw.logo_url) ||
      toString(companyProfile?.image) ||
      undefined,
    pe: toNumber(raw.pe) ?? toNumber(raw.pe_ratio) ?? toNumber(raw.peRatio),
    peRatio: toNumber(raw.pe) ?? toNumber(raw.pe_ratio) ?? toNumber(raw.peRatio),
    pCash: toNumber(raw.p_cash),
    roe: normalizePercentMetric(toNumber(raw.roe)),
    quickRatio: toNumber(raw.quick_ratio),
    impureRatio: normalizePercentMetric(toNumber(raw.impure_ratio)),
    forwardPe: toNumber(raw.forward_pe),
    pFreeCashFlow: toNumber(raw.p_free_cash_flow),
    roa: normalizePercentMetric(toNumber(raw.roa)),
    currentRatio: toNumber(raw.current_ratio),
    peg: toNumber(raw.peg),
    dividendYield: normalizePercentMetric(
      toNumber(raw.dividend_yield) ?? toNumber(raw.dividendYield),
    ),
    grossMargin: normalizePercentMetric(toNumber(raw.gross_margin)),
    payoutRatio: normalizePercentMetric(toNumber(raw.payout_ratio)),
    ps: toNumber(raw.ps),
    epsGrowthThisYear: normalizePercentMetric(
      toNumber(raw.eps_growth_this_year),
    ),
    profitMargin: normalizePercentMetric(toNumber(raw.profit_margin)),
    debtRatio: normalizePercentMetric(toNumber(raw.debt_ratio)),
    pb: toNumber(raw.pb),
    epsGrowthNextYear: normalizePercentMetric(
      toNumber(raw.eps_growth_next_year),
    ),
    operMargin: normalizePercentMetric(toNumber(raw.oper_margin)),
    liquidityRatio: toNumber(raw.liquidity_ratio),
    rsi14: toNumber(raw.rsi_14),
    beta: toNumber(raw.beta),
    gapPerc: normalizePercentMetric(toNumber(raw.gap_perc)),
    relativeVolume: toNumber(raw.relative_volume),
    perfWeek: normalizePercentMetric(toNumber(raw.perf_week)),
    perfMonth: normalizePercentMetric(toNumber(raw.perf_month)),
    perfYtd: normalizePercentMetric(toNumber(raw.perf_ytd)),
    perfYear: normalizePercentMetric(toNumber(raw.perf_year)),
  };
};

const mapStringList = (items: unknown): ScreenerFilterOption[] | undefined => {
  if (!Array.isArray(items)) return undefined;
  const mapped = items
    .map((item) => {
      if (typeof item !== "string" || !item.trim()) return null;
      return { value: item, label: item };
    })
    .filter((x): x is ScreenerFilterOption => x !== null);
  return mapped.length > 0 ? mapped : undefined;
};

const normalizeFilterOptions = (
  raw: unknown,
): ScreenerFilterOptions | undefined => {
  if (!raw || typeof raw !== "object") return undefined;

  const source = raw as Record<string, unknown>;
  const result: ScreenerFilterOptions = {};

  const sectors = mapStringList(source.sectors);
  const industries = mapStringList(source.industries);
  if (sectors) result.sector = sectors;
  if (industries) result.industry = industries;

  const mapOptions = (items: unknown): ScreenerFilterOption[] | undefined => {
    if (!Array.isArray(items)) return undefined;
    const mapped = items
      .map((item) => {
        if (typeof item === "string") {
          return { value: item, label: item };
        }
        if (item && typeof item === "object") {
          const row = item as Record<string, unknown>;
          const value = toString(row.value) || toString(row.id);
          const label = toString(row.label) || toString(row.name) || value;
          if (!value) return null;
          return { value, label };
        }
        return null;
      })
      .filter((x): x is ScreenerFilterOption => x !== null);

    return mapped.length > 0 ? mapped : undefined;
  };

  for (const key of Object.keys(source)) {
    const options = mapOptions(source[key]);
    if (options) {
      (result as Record<string, ScreenerFilterOption[]>)[key] = options;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
};

export const normalizeStockScreenerResponse = (
  payload: unknown,
  query: { page?: number; limit?: number },
): StockScreenerResponse => {
  const root = (payload && typeof payload === "object" ? payload : {}) as Record<
    string,
    unknown
  >;

  const dataRaw = Array.isArray(root.results)
    ? root.results
    : Array.isArray(root.data)
      ? root.data
      : Array.isArray(payload)
        ? payload
        : [];

  const page = query.page ?? toNumber(root.current_page) ?? 1;
  const limit = query.limit ?? 25;

  const data = dataRaw.map((row) =>
    normalizeRow((row && typeof row === "object" ? row : {}) as Record<
      string,
      unknown
    >),
  );

  const totalRecords =
    toNumber(root.total_records) ?? toNumber(root.total) ?? data.length;

  const filterOptions =
    normalizeFilterOptions(root.filter_options) ??
    normalizeFilterOptions(root.filters) ??
    normalizeFilterOptions(root.filterOptions) ??
    (() => {
      const sectors = mapStringList(root.sectors);
      const industries = mapStringList(root.industries);
      if (!sectors && !industries) return undefined;
      return {
        ...(sectors ? { sector: sectors } : {}),
        ...(industries ? { industry: industries } : {}),
      };
    })();

  return {
    data,
    pagination: {
      page,
      limit,
      total: totalRecords,
      total_pages:
        toNumber(root.total_pages) ??
        Math.max(1, Math.ceil(totalRecords / Math.max(limit, 1))),
    },
    filterOptions,
    message: toString(root.message) || undefined,
  };
};

export const withAnyOption = (
  options: ScreenerFilterOption[] | undefined,
  anyLabel: string,
): ScreenerFilterOption[] => {
  const base = options?.length
    ? options
    : [];
  const withoutDup = base.filter((o) => o.value !== ANY);
  return [{ value: ANY, label: anyLabel }, ...withoutDup];
};
