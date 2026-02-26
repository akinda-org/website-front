import api from "../auth/api";
import type { DashboardFilters, DashboardStatsResponse } from "./dashboard.type";

/**
 * Get comprehensive dashboard statistics
 * @param filters - Filter options (today, week, month, year, daterange)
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

