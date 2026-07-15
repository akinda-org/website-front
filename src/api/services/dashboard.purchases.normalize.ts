import type {
  DashboardPurchaseRow,
  DashboardPurchasesSummary,
  DashboardPurchasesPagination,
  NormalizedDashboardPurchasesResponse,
} from "./dashboard.type";

const EMPTY_SUMMARY: DashboardPurchasesSummary = {
  totalRevenue: 0,
  potentialSales: 0,
  averageTransactionValue: 0,
  successfulTransactions: 0,
  failedTransactions: 0,
  pendingTransactions: 0,
  revenueChangePercent: 0,
  potentialSalesChangePercent: 0,
  successfulChangePercent: 0,
  failedChangePercent: 0,
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function pickString(record: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
    }
  }
  return "";
}

function extractEmail(record: Record<string, unknown>): string {
  const user = asRecord(record.user ?? record.User);

  const direct = pickString(
    record,
    "user_email",
    "userEmail",
    "email",
    "Email",
    "customer_email",
    "customerEmail",
    "login",
    "user_login",
    "userLogin",
  );
  if (direct) return direct;

  const nested = pickString(
    user,
    "email",
    "Email",
    "user_email",
    "userEmail",
    "login",
  );
  if (nested) return nested;

  for (const [key, value] of Object.entries(record)) {
    if (
      /email/i.test(key) &&
      typeof value === "string" &&
      value.trim().includes("@")
    ) {
      return value.trim();
    }
  }

  for (const [key, value] of Object.entries(user)) {
    if (
      typeof value === "string" &&
      value.trim() &&
      (/email/i.test(key) || value.includes("@"))
    ) {
      return value.trim();
    }
  }

  return "";
}

function pickNumber(record: Record<string, unknown>, ...keys: string[]): number {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

function normalizeSummary(raw: unknown): DashboardPurchasesSummary {
  const record = asRecord(raw);

  return {
    totalRevenue: pickNumber(
      record,
      "totalRevenue",
      "total_revenue",
      "revenue",
    ),
    potentialSales: pickNumber(
      record,
      "potentialSales",
      "potential_sales",
      "potentialRevenue",
      "potential_revenue",
    ),
    averageTransactionValue: pickNumber(
      record,
      "averageTransactionValue",
      "average_transaction_value",
      "avgTransactionValue",
      "avg_transaction_value",
    ),
    successfulTransactions: pickNumber(
      record,
      "successfulTransactions",
      "successful_transactions",
      "paidCount",
      "paid_count",
    ),
    failedTransactions: pickNumber(
      record,
      "failedTransactions",
      "failed_transactions",
      "failedCount",
      "failed_count",
    ),
    pendingTransactions: pickNumber(
      record,
      "pendingTransactions",
      "pending_transactions",
      "pendingCount",
      "pending_count",
    ),
    revenueChangePercent: pickNumber(
      record,
      "revenueChangePercent",
      "revenue_change_percent",
      "revenueChange",
      "revenue_change",
    ),
    potentialSalesChangePercent: pickNumber(
      record,
      "potentialSalesChangePercent",
      "potential_sales_change_percent",
      "potentialSalesChange",
      "potential_sales_change",
    ),
    successfulChangePercent: pickNumber(
      record,
      "successfulChangePercent",
      "successful_change_percent",
    ),
    failedChangePercent: pickNumber(
      record,
      "failedChangePercent",
      "failed_change_percent",
    ),
  };
}

function normalizePagination(raw: unknown): DashboardPurchasesPagination {
  const record = asRecord(raw);

  return {
    page: pickNumber(record, "page") || 1,
    limit: pickNumber(record, "limit") || 20,
    total: pickNumber(record, "total"),
    totalPages:
      pickNumber(record, "totalPages", "total_pages") ||
      (pickNumber(record, "limit")
        ? Math.ceil(
            pickNumber(record, "total") / pickNumber(record, "limit"),
          )
        : 0),
  };
}

function normalizePurchaseRow(
  raw: unknown,
  index: number,
): DashboardPurchaseRow {
  const record = asRecord(raw);
  const user = asRecord(record.user ?? record.User);
  const userEmail = extractEmail(record);

  const userName =
    pickString(record, "user_name", "userName", "username", "name") ||
    [
      pickString(user, "first_name", "firstName"),
      pickString(user, "last_name", "lastName"),
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    pickString(user, "name", "full_name", "fullName");

  return {
    id:
      pickString(record, "id", "transactionId", "transaction_id") ||
      `purchase-${index}`,
    userName,
    userEmail,
    email: userEmail,
    planName: pickString(
      record,
      "plan_name",
      "planName",
      "pricing_plan_name",
      "pricingPlanName",
    ),
    amount: pickNumber(
      record,
      "amount",
      "purchases",
      "purchaseAmount",
      "purchase_amount",
      "totalAmount",
      "total_amount",
    ),
    originalPrice: pickNumber(
      record,
      "original_price",
      "originalPrice",
      "originalAmount",
      "original_amount",
    ),
    discountAmount: pickNumber(
      record,
      "discount_amount",
      "discountAmount",
      "discount",
    ),
    subscriptionStatus: pickString(
      record,
      "subscription_status",
      "subscriptionStatus",
      "status",
      "paymentStatus",
      "payment_status",
    ),
    time:
      pickString(
        record,
        "time",
        "created_at",
        "createdAt",
        "purchased_at",
        "purchasedAt",
        "paid_at",
        "paidAt",
      ) || null,
  };
}

function extractItems(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;

  const record = asRecord(data);
  const nested = record.items ?? record.purchases ?? record.data ?? record.rows;

  return Array.isArray(nested) ? nested : [];
}

export function normalizeDashboardPurchasesResponse(
  payload: unknown,
): NormalizedDashboardPurchasesResponse {
  const root = asRecord(payload);
  const data = root.data;
  const dataRecord = asRecord(data);

  const items = extractItems(data).map(normalizePurchaseRow);
  const summarySource =
    root.summary ??
    dataRecord.summary ??
    dataRecord.stats ??
    dataRecord.metrics ??
    data;

  const summary = {
    ...EMPTY_SUMMARY,
    ...normalizeSummary(summarySource),
  };

  summary.totalRevenue = sumPurchaseAmounts(items);
  summary.potentialSales = sumPurchaseOriginalPrices(items);

  if (
    !summary.averageTransactionValue &&
    summary.totalRevenue &&
    items.length > 0
  ) {
    summary.averageTransactionValue = summary.totalRevenue / items.length;
  }

  return {
    success: Boolean(root.success ?? true),
    message: pickString(root, "message"),
    error: pickString(root, "error") || undefined,
    items,
    summary,
    pagination: normalizePagination(root.pagination ?? dataRecord.pagination),
  };
}

export function sumPurchaseAmounts(items: DashboardPurchaseRow[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

export function sumPurchaseOriginalPrices(
  items: DashboardPurchaseRow[],
): number {
  return items.reduce((sum, item) => sum + item.originalPrice, 0);
}

export function isActiveSubscriptionStatus(status: string): boolean {
  const normalized = status.trim().toLowerCase();
  return [
    "active",
    "paid",
    "success",
    "successful",
    "completed",
    "succeeded",
    "trialing",
  ].includes(normalized);
}

export function formatPurchaseCurrency(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
