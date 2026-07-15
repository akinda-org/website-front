/**
 * Dashboard API types (camelCase to match actual API response)
 */

export type FilterType =
  | "today"
  | "week"
  | "month"
  | "last_month"
  | "year"
  | "daterange";

export interface DashboardFilters {
  filter?: FilterType;
  start_date?: string; // ISO 8601 format: YYYY-MM-DD
  end_date?: string; // ISO 8601 format: YYYY-MM-DD
}

export interface AnalyticsBySector {
  sector: string;
  count: string;
  percentage: number;
}

export interface AnalyticsBySignal {
  signal: string;
  count: string;
  percentage: number;
}

export interface TopAnalyzedStock {
  stockSymbol: string;
  companyName: string;
  analysisCount: string;
}

export interface AnalyticsStats {
  totalAnalytics: string;
  uniqueStocksAnalyzed: string;
  analyticsBySignal: AnalyticsBySignal[];
  analyticsBySector: AnalyticsBySector[];
  topAnalyzedStocks: TopAnalyzedStock[];
}

export interface FeatureUsageByType {
  type: string;
  usageCount: string;
  percentage: number;
}

export interface TopUsedFeature {
  featureKey: string;
  featureName: string;
  usageCount: string;
  percentage: number;
}

export interface FeatureUsageStats {
  totalFeatureUsage: string;
  uniqueFeaturesUsed: string;
  averageFeaturesPerUser: number;
  featureUsageByType: FeatureUsageByType[];
  topUsedFeatures: TopUsedFeature[];
}

export interface NotificationsByType {
  type: string;
  count: string;
  percentage: number;
}

export interface NotificationStats {
  totalNotifications: string;
  notificationsSent: string;
  notificationsScheduled: string;
  notificationsFailed: string;
  notificationsCancelled: string;
  readRate: number;
  unreadCount: string;
  notificationsByType: NotificationsByType[];
}

export interface PortfolioStats {
  totalUsersWithPortfolios: string;
  usersWithBrokerIntegration: string;
  totalIntegratedPortfoliosValue: number;
}

export interface SubscriptionByPlan {
  planId: number;
  planName: string;
  totalCount: string;
  activeCount: string;
  boughtInPeriod: string;
  revenue: number;
}

export interface PurchaseByPlan {
  planId: number;
  planName: string;
  purchaseCount: string;
}

export interface ConversionRate {
  planId: number;
  planName: string;
  conversions: string;
  conversionRate: number;
}

export interface CancelledSubscriptionByUser {
  userId: string;
  cancelledCount: string;
}

export interface PricingPlanStats {
  totalSubscriptions: string;
  activeSubscriptions: string;
  cancelledSubscriptions: string;
  renewals: string;
  downgrades: string;
  averageRevenuePerUser: number;
  subscriptionsByPlan: SubscriptionByPlan[];
  purchasesByPlan: PurchaseByPlan[];
  conversionRates: ConversionRate[];
  cancelledSubscriptionsByUser: CancelledSubscriptionByUser[];
}

export interface RevenueByPlan {
  planId: number;
  planName: string;
  revenue: number;
  percentage: number;
}

export interface TransactionStatusBreakdown {
  status: string;
  count: string;
  percentage: number;
}

export interface RevenueStats {
  totalRevenue: number;
  totalTransactions: string;
  averageTransactionValue: number;
  successfulTransactions: string;
  failedTransactions: string;
  pendingTransactions: string;
  revenueByPlan: RevenueByPlan[];
  transactionStatusBreakdown: TransactionStatusBreakdown[];
}

export interface SystemHealth {
  totalApiCalls: string;
  apiSuccessRate: number;
  errorCount: string;
  averageResponseTimeMs: number;
  lastUpdated: string;
}

export interface UsersByPlan {
  planId: number;
  planName: string;
  userCount: string;
  percentage: number;
}

export interface UserStats {
  totalUsers: string;
  activeUsers: string;
  newUsers: string;
  userGrowthRate: number;
  usersByPlan: UsersByPlan[];
}

export interface DashboardStats {
  userStats: UserStats;
  portfolioStats: PortfolioStats;
  pricingPlanStats: PricingPlanStats;
  revenueStats: RevenueStats;
  analyticsStats: AnalyticsStats;
  notificationStats: NotificationStats;
  featureUsageStats: FeatureUsageStats;
  systemHealth: SystemHealth;
}

export interface DashboardStatsResponse {
  success: boolean;
  message: string;
  error?: string;
  data: DashboardStats;
}

export interface DashboardPurchasesQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  method?: string;
}

export interface DashboardPurchaseRow {
  id: string;
  userName: string;
  userEmail: string;
  email: string;
  planName: string;
  amount: number;
  originalPrice: number;
  discountAmount: number;
  subscriptionStatus: string;
  time: string | null;
}

export interface DashboardPurchasesSummary {
  totalRevenue: number;
  potentialSales: number;
  averageTransactionValue: number;
  successfulTransactions: number;
  failedTransactions: number;
  pendingTransactions: number;
  revenueChangePercent: number;
  potentialSalesChangePercent: number;
  successfulChangePercent: number;
  failedChangePercent: number;
}

export interface DashboardPurchasesPagination {
  limit: number;
  page: number;
  total: number;
  totalPages: number;
}

export interface NormalizedDashboardPurchasesResponse {
  success: boolean;
  message: string;
  error?: string;
  items: DashboardPurchaseRow[];
  summary: DashboardPurchasesSummary;
  pagination: DashboardPurchasesPagination;
}
