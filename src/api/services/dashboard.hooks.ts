import { useQuery } from "@tanstack/react-query";
import { getDashboardStats, getDashboardPurchases } from "./dashboard.api";
import type {
  DashboardFilters,
  DashboardPurchasesQuery,
} from "./dashboard.type";

/**
 * Query keys for dashboard cache management
 */
export const dashboardKeys = {
  all: ["dashboard"] as const,
  stats: (filters?: DashboardFilters) =>
    [...dashboardKeys.all, "stats", filters] as const,
  purchases: (query?: DashboardPurchasesQuery) =>
    [...dashboardKeys.all, "purchases", query] as const,
};

/**
 * Hook to fetch dashboard statistics
 * @param filters - Filter options
 * @returns Query result with dashboard statistics
 */
export const useDashboardStats = (filters?: DashboardFilters) => {
  return useQuery({
    queryKey: dashboardKeys.stats(filters),
    queryFn: () => getDashboardStats(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook to fetch paginated dashboard purchases for Finance page
 */
export const useDashboardPurchases = (
  query: DashboardPurchasesQuery = {},
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: dashboardKeys.purchases(query),
    queryFn: () => getDashboardPurchases(query),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: options?.enabled ?? true,
  });
};

