import React from "react";
import { DashboardStatsCard } from "../../../../components/DashboardStatsCard";
import { VisitorsTrendChart } from "../VisitorsTrendChart";
import { ArrowRightIcon } from "../../../../../assets/icons";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface WebsiteAnalyticsProps {
  stats: DashboardStats;
}

/**
 * WebsiteAnalytics component displays website analytics section with stats and chart
 */
export const WebsiteAnalytics: React.FC<WebsiteAnalyticsProps> = ({ stats }) => {
  const handleInfoClick = () => {
    console.log("Info button clicked");
  };

  const handleViewDetails = () => {
    console.log("View details clicked");
  };

  // Convert string values to numbers
  const totalUsers = parseInt(stats.userStats.totalUsers) || 0;
  const activeUsers = parseInt(stats.userStats.activeUsers) || 0;
  const newUsers = parseInt(stats.userStats.newUsers) || 0;
  
  // Calculate visitors (using total users + active users as proxy)
  const totalVisitors = totalUsers + activeUsers;
  const authorizedUsers = activeUsers;
  const notAuthorizedUsers = totalVisitors - authorizedUsers;

  return (
    <div className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Website Analytics</h2>
        <button className={styles.viewDetailsButton} onClick={handleViewDetails}>
          <span className={styles.viewDetailsText}>View details</span>
          <ArrowRightIcon />
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className={styles.statsContainer}>
        <div className={styles.statsGrid}>
          <DashboardStatsCard
            title="Authorized"
            value={authorizedUsers.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Not authorized"
            value={notAuthorizedUsers.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="New registrations"
            value={newUsers.toLocaleString()}
            changePercentage={stats.userStats.userGrowthRate}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Total registered"
            value={totalUsers.toLocaleString()}
            changePercentage={0}
            dateRange="Cumulative"
            onInfoClick={handleInfoClick}
          />
        </div>
      </div>

      {/* Visitors Trend Chart */}
      <div className={styles.chartContainer}>
        <VisitorsTrendChart stats={stats} />
      </div>
    </div>
  );
};
