import React from "react";
import { Skeleton } from "antd";
import styles from "./index.module.css";

/**
 * StatsCardSkeleton - skeleton for individual stats card
 */
const StatsCardSkeleton: React.FC = () => {
  return (
    <div className={styles.statsCard}>
      <div className={styles.statsCardHeader}>
        <Skeleton.Input active size="small" style={{ width: 120, height: 20 }} />
        <Skeleton.Avatar active size="small" shape="circle" />
      </div>
      <div className={styles.statsCardContent}>
        <Skeleton.Input active size="large" style={{ width: 100, height: 36 }} />
        <div className={styles.statsCardFooter}>
          <Skeleton.Input active size="small" style={{ width: 60, height: 16 }} />
          <Skeleton.Input active size="small" style={{ width: 100, height: 16 }} />
        </div>
      </div>
    </div>
  );
};

/**
 * SectionHeaderSkeleton - skeleton for section header with title and button
 */
const SectionHeaderSkeleton: React.FC = () => {
  return (
    <div className={styles.sectionHeader}>
      <Skeleton.Input active size="default" style={{ width: 180, height: 28 }} />
      <Skeleton.Button active size="default" style={{ width: 140 }} />
    </div>
  );
};

/**
 * ChartSkeleton - skeleton for chart component
 */
const ChartSkeleton: React.FC<{ height?: number }> = ({ height = 320 }) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartHeader}>
        <Skeleton.Input active size="default" style={{ width: 150, height: 24 }} />
        <div className={styles.chartLegend}>
          <Skeleton.Button active size="small" style={{ width: 80, height: 32 }} />
          <Skeleton.Button active size="small" style={{ width: 100, height: 32 }} />
          <Skeleton.Button active size="small" style={{ width: 120, height: 32 }} />
        </div>
      </div>
      <div className={styles.chartContent} style={{ height }}>
        <Skeleton.Node active style={{ width: "100%", height: "100%" }}>
          <div className={styles.chartPlaceholder}>
            <div className={styles.chartLines}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className={styles.chartLine} />
              ))}
            </div>
            <div className={styles.chartAxis}>
              {[...Array(15)].map((_, i) => (
                <Skeleton.Input
                  key={i}
                  active
                  size="small"
                  style={{ width: 20, height: 10 }}
                />
              ))}
            </div>
          </div>
        </Skeleton.Node>
      </div>
    </div>
  );
};

/**
 * DashboardSkeleton - main skeleton component for Dashboard page
 */
export const DashboardSkeleton: React.FC = () => {
  return (
    <div className={styles.container}>
      {/* Header Skeleton */}
      <div className={styles.header}>
        <Skeleton.Input active size="large" style={{ width: 200, height: 38 }} />
        <div className={styles.filterButtons}>
          <Skeleton.Button active size="default" style={{ width: 240 }} />
          <Skeleton.Button active size="default" style={{ width: 200 }} />
          <Skeleton.Button active size="default" style={{ width: 100 }} />
        </div>
      </div>

      {/* Main Stats Grid Skeleton - 4 cards */}
      <div className={styles.statsGrid4}>
        {[...Array(4)].map((_, i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>

      {/* Website Analytics Section */}
      <div className={styles.section}>
        <SectionHeaderSkeleton />
        
        {/* Stats Grid - 4 cards */}
        <div className={styles.statsGrid4}>
          {[...Array(4)].map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>

        {/* Chart */}
        <ChartSkeleton />
      </div>

      {/* Subscriptions Section */}
      <div className={styles.section}>
        <SectionHeaderSkeleton />
        
        {/* Stats Grid - 5 cards */}
        <div className={styles.statsGrid5}>
          {[...Array(5)].map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>

        {/* Chart */}
        <ChartSkeleton height={240} />
      </div>

      {/* Portfolios Section */}
      <div className={styles.section}>
        <SectionHeaderSkeleton />
        
        {/* Stats Grid - 4 cards */}
        <div className={styles.statsGrid4}>
          {[...Array(4)].map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>

        {/* Two Charts Side by Side */}
        <div className={styles.chartsGrid}>
          <ChartSkeleton height={240} />
          <ChartSkeleton height={240} />
        </div>
      </div>
    </div>
  );
};

