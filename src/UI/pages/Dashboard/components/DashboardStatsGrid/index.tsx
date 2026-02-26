import React from "react";
import { DashboardStatsCard } from "../../../../components/DashboardStatsCard";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface DashboardStatsGridProps {
  stats: DashboardStats;
}

/**
 * DashboardStatsGrid component displays a grid of statistics cards
 */
export const DashboardStatsGrid: React.FC<DashboardStatsGridProps> = ({ stats }) => {
  const handleInfoClick = () => {
    console.log("Info button clicked");
  };

  // Convert string values to numbers and format
  const totalUsers = parseInt(stats.userStats.totalUsers) || 0;
  const activeUsers = parseInt(stats.userStats.activeUsers) || 0;
  const totalRevenue = stats.revenueStats.totalRevenue || 0;
  const avgTransaction = stats.revenueStats.averageTransactionValue || 0;

  const formatValue = (value: number, prefix?: string): string => {
    if (prefix) {
      return `${prefix}${value.toLocaleString()}`;
    }
    return value.toLocaleString();
  };

  return (
    <div className={styles.statsGrid}>
      <DashboardStatsCard
        title="Total Users"
        value={formatValue(totalUsers)}
        changePercentage={stats.userStats.userGrowthRate}
        dateRange="Current period"
        onInfoClick={handleInfoClick}
      />

      <DashboardStatsCard
        title="Active Users"
        value={formatValue(activeUsers)}
        changePercentage={0}
        dateRange="Current period"
        onInfoClick={handleInfoClick}
      />

      <DashboardStatsCard
        title="Total Revenue"
        value={formatValue(Math.round(totalRevenue), "$")}
        changePercentage={0}
        dateRange="Current period"
        onInfoClick={handleInfoClick}
      />

      <DashboardStatsCard
        title="Avg Transaction"
        value={formatValue(Math.round(avgTransaction), "$")}
        changePercentage={0}
        dateRange="Current period"
        onInfoClick={handleInfoClick}
      />
    </div>
  );
};

