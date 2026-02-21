import React from "react";
import { DashboardStatsCard } from "../../../../components/DashboardStatsCard";
import { RevenueTrendChart } from "../RevenueTrendChart";
import { ArrowRightIcon } from "../../../../../assets/icons";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface SubscriptionsProps {
  stats: DashboardStats;
}

/**
 * Subscriptions component displays subscription analytics section
 */
export const Subscriptions: React.FC<SubscriptionsProps> = ({ stats }) => {
  const handleInfoClick = () => {
    console.log("Info button clicked");
  };

  const handleViewSubscriptions = () => {
    console.log("View subscriptions clicked");
  };

  // Convert string values to numbers
  const activeSubscriptions = parseInt(stats.pricingPlanStats.activeSubscriptions) || 0;
  const totalSubscriptions = parseInt(stats.pricingPlanStats.totalSubscriptions) || 0;
  const cancelledSubscriptions = parseInt(stats.pricingPlanStats.cancelledSubscriptions) || 0;
  const totalRevenue = stats.revenueStats.totalRevenue || 0;

  // Calculate churn rate
  const churnRate = activeSubscriptions > 0
    ? ((cancelledSubscriptions / activeSubscriptions) * 100).toFixed(1)
    : "0.0";

  return (
    <div className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Subscriptions</h2>
        <button className={styles.viewDetailsButton} onClick={handleViewSubscriptions}>
          <span className={styles.viewDetailsText}>View subscriptions</span>
          <ArrowRightIcon />
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className={styles.statsContainer}>
        <div className={styles.statsGrid}>
          <DashboardStatsCard
            title="Active Subscribers"
            value={activeSubscriptions.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="New Subscriptions"
            value={totalSubscriptions.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Cancellations"
            value={cancelledSubscriptions.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Churn Rate"
            value={`${churnRate}%`}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Total Revenue"
            value={`$${Math.round(totalRevenue).toLocaleString()}`}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <div className={styles.chartContainer}>
        <RevenueTrendChart stats={stats} />
      </div>
    </div>
  );
};
