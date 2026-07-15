import api from "../auth/api";
import type {
  DashboardFilters,
  DashboardStatsResponse,
  DashboardPurchasesQuery,
  NormalizedDashboardPurchasesResponse,
} from "./dashboard.type";
import { normalizeDashboardPurchasesResponse } from "./dashboard.purchases.normalize";

/**
 * Get comprehensive dashboard statistics
 * @param filters - Filter options (today, week, month, last_month, year, daterange)
 * @returns Dashboard statistics
 */
export const getDashboardStats = async (
  filters?: DashboardFilters
): Promise<DashboardStatsResponse> => {
  const params: Record<string, string> = {};

  if (filters?.filter) {
    params.filter = filters.filter;
  }

  if (filters?.filter === "daterange") {
    if (filters.start_date) {
      params.start_date = filters.start_date;
    }
    if (filters.end_date) {
      params.end_date = filters.end_date;
    }
  }

  const response = await api.get<DashboardStatsResponse>("/dashboard/stats", {
    params,
  });

  return response.data;
};

/**
 * Get paginated purchase records for the Finance dashboard
 */
export const getDashboardPurchases = async (
  query: DashboardPurchasesQuery = {},
): Promise<NormalizedDashboardPurchasesResponse> => {
  const params: Record<string, string | number> = {};

  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  if (query.filter) params.filter = query.filter;
  if (query.field) params.field = query.field;
  if (query.method) params.method = query.method;

  const response = await api.get<unknown>("/dashboard/purchases", {
    params,
  });

  return normalizeDashboardPurchasesResponse(response.data);
};
