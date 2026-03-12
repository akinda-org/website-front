import React from "react";
import { DashboardStatsCard } from "../../../../components/DashboardStatsCard";
// import { PortfoliosTrendCharts } from "../PortfoliosTrendCharts";
// import { ArrowRightIcon } from "../../../../../assets/icons";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface PortfoliosProps {
  stats: DashboardStats;
}

/**
 * Portfolios component displays portfolio analytics section
 */
export const Portfolios: React.FC<PortfoliosProps> = ({ stats }) => {
  const handleInfoClick = () => {
    console.log("Info button clicked");
  };

  // const handleViewPortfolios = () => {
  //   console.log("View portfolios clicked");
  // };

  // Convert string values to numbers
  const totalUsersWithPortfolios =
    parseInt(stats.portfolioStats.totalUsersWithPortfolios) || 0;
  const usersWithBrokerIntegration =
    parseInt(stats.portfolioStats.usersWithBrokerIntegration) || 0;
  const totalIntegratedPortfoliosValue =
    stats.portfolioStats.totalIntegratedPortfoliosValue || 0;

  // Calculate integrated vs manual percentage
  const integratedPercentage =
    totalUsersWithPortfolios > 0
      ? Math.round(
          (usersWithBrokerIntegration / totalUsersWithPortfolios) * 100,
        )
      : 0;
  const manualPercentage = 100 - integratedPercentage;

  // Format portfolio value
  const formatPortfolioValue = (value: number): string => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return `$${value.toLocaleString()}`;
  };

  return (
    <div className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Portfolios</h2>
        {/* <button className={styles.viewDetailsButton} onClick={handleViewPortfolios}>
          <span className={styles.viewDetailsText}>View portfolios</span>
          <ArrowRightIcon />
        </button> */}
      </div>

      {/* Stats Cards Grid */}
      <div className={styles.statsContainer}>
        <div className={styles.statsGrid}>
          <DashboardStatsCard
            title="Users with Portfolios"
            value={totalUsersWithPortfolios.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Broker Integration Users"
            value={usersWithBrokerIntegration.toLocaleString()}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Integrated Portfolio Value"
            value={formatPortfolioValue(totalIntegratedPortfoliosValue)}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />

          <DashboardStatsCard
            title="Integrated vs Manual"
            value={`${integratedPercentage}% / ${manualPercentage}%`}
            changePercentage={0}
            dateRange="Current period"
            onInfoClick={handleInfoClick}
          />
        </div>
      </div>

      {/* Trend Charts */}
      {/* <div className={styles.chartsContainer}>
        <PortfoliosTrendCharts stats={stats} />
      </div> */}
    </div>
  );
};
