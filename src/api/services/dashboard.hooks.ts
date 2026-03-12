import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "./dashboard.api";
import type { DashboardFilters } from "./dashboard.type";

/**
 * Query keys for dashboard cache management
 */
export const dashboardKeys = {
  all: ["dashboard"] as const,
  stats: (filters?: DashboardFilters) => [...dashboardKeys.all, "stats", filters] as const,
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

