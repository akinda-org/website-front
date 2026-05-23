import type { ShariahScreeningResponse } from "./shariah-screening.type";

/** Legacy production payload (`api.akinda.io`) — differs from test-api full shape. */
type LegacyShariahPayload = {
  ticker?: string;
  company_name?: string;
  halal_rating?: number;
  halal_status?: string;
  debt_ratio?: number;
  debt_ratio_dollar?: number;
  liquidity_ratio?: number;
  liquidity_ratio_dollar?: number;
  impure_ratio?: number;
  doubtful_revenue?: number;
  non_halal_income?: number;
  interest_debt?: number;
  restricted_cash?: number;
  operating_lease?: number;
  prohibited_revenue?: number;
  last_scanned?: string;
  has_data?: boolean;
  force_haram?: boolean;
  halal_revenue_source?: string | null;
  doubtful_revenue_source?: string | null;
  non_compliant_revenue_source?: string | null;
};

function isFullShape(
  raw: Record<string, unknown>,
): raw is ShariahScreeningResponse & Record<string, unknown> {
  return typeof raw.compliant_revenue_perc === "number";
}

export function unwrapShariahPayload(payload: unknown): Record<string, unknown> {
  if (!payload || typeof payload !== "object") {
    return {};
  }
  const record = payload as Record<string, unknown>;
  if (
    "data" in record &&
    record.data &&
    typeof record.data === "object" &&
    !Array.isArray(record.data)
  ) {
    return record.data as Record<string, unknown>;
  }
  return record;
}

function mapLegacyShariahPayload(
  raw: LegacyShariahPayload & Record<string, unknown>,
): ShariahScreeningResponse {
  const impureRatio = Number(raw.impure_ratio ?? 0);
  const doubtfulPerc = Number(raw.doubtful_revenue ?? 0);
  const compliantPerc = Math.max(0, 100 - impureRatio - doubtfulPerc);
  const nonCompliantDollar = Number(raw.non_halal_income ?? 0);
  const totalRevenue =
    impureRatio > 0 ? nonCompliantDollar / (impureRatio / 100) : nonCompliantDollar;

  const halalStatus =
    typeof raw.halal_status === "string" && raw.halal_status.trim()
      ? raw.halal_status
      : raw.force_haram
        ? "NOT_HALAL"
        : "HALAL";

  return {
    company_name: String(raw.company_name ?? raw.ticker ?? ""),
    ticker: String(raw.ticker ?? ""),
    halal_rating: Number(raw.halal_rating ?? 0),
    halal_status: halalStatus,
    compliant_revenue_perc: compliantPerc,
    doubtful_revenue_perc: doubtfulPerc,
    non_compliant_revenue_perc: impureRatio,
    compliant_revenue_dollar: (totalRevenue * compliantPerc) / 100,
    doubtful_revenue_dollar: (totalRevenue * doubtfulPerc) / 100,
    non_compliant_revenue_dollar: nonCompliantDollar,
    debt_ratio: Number(raw.debt_ratio ?? 0),
    debt_ratio_dollar: Number(raw.debt_ratio_dollar ?? 0),
    liquidity_ratio: Number(raw.liquidity_ratio ?? 0),
    liquidity_ratio_dollar: Number(raw.liquidity_ratio_dollar ?? 0),
    halal_revenue_source: raw.halal_revenue_source ?? null,
    doubtful_revenue_source: raw.doubtful_revenue_source ?? null,
    non_compliant_revenue_source: raw.non_compliant_revenue_source ?? null,
    interest_debt: raw.interest_debt,
    operating_lease: raw.operating_lease,
    prohibited_revenue: raw.prohibited_revenue,
    last_scanned: raw.last_scanned,
  };
}

export function normalizeShariahScreeningResponse(
  payload: unknown,
): ShariahScreeningResponse {
  const raw = unwrapShariahPayload(payload);
  if (isFullShape(raw)) {
    return raw as ShariahScreeningResponse;
  }
  return mapLegacyShariahPayload(raw as LegacyShariahPayload & Record<string, unknown>);
}

/** Fill missing dollar numerators using trailing market cap (36-mo average proxy). */
export function enrichShariahScreeningWithMarketCap(
  data: ShariahScreeningResponse,
  marketCap: number | null | undefined,
): ShariahScreeningResponse {
  if (!marketCap || !Number.isFinite(marketCap) || marketCap <= 0) {
    return data;
  }

  return {
    ...data,
    debt_ratio_dollar:
      data.debt_ratio_dollar > 0
        ? data.debt_ratio_dollar
        : (marketCap * data.debt_ratio) / 100,
    liquidity_ratio_dollar:
      data.liquidity_ratio_dollar > 0
        ? data.liquidity_ratio_dollar
        : (marketCap * data.liquidity_ratio) / 100,
  };
}
