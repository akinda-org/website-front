import React from "react";
import styles from "./index.module.css";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  InfoCircleIcon,
} from "../../../assets/icons";

/**
 * Props for DashboardStatsCard component
 */
interface DashboardStatsCardProps {
  /** Title of the metric (e.g., "Total visitors") */
  title: string;
  /** Main numeric value to display (e.g., "42,120") */
  value: string | number;
  /** Change percentage value (e.g., 8.2) */
  changePercentage: number;
  /** Date range text (e.g., "Jan 1 - Jan 31") */
  dateRange: string;
  /** Optional click handler for info button */
  onInfoClick?: () => void;
}

/**
 * DashboardStatsCard component displays a metric card with title, value, change percentage, and date range
 */
export const DashboardStatsCard: React.FC<DashboardStatsCardProps> = ({
  title,
  value,
  changePercentage,
  dateRange,
  onInfoClick,
}) => {
  const isPositive = changePercentage >= 0;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <p className={styles.title}>{title}</p>
        {onInfoClick && (
          <button
            className={styles.infoButton}
            onClick={onInfoClick}
            type="button"
            aria-label="More information"
          >
            <InfoCircleIcon />
          </button>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.numberSection}>
          <p className={styles.value}>{value}</p>
          <div className={styles.changeRow}>
            <div
              className={`${styles.change} ${
                isPositive ? styles.changePositive : styles.changeNegative
              }`}
            >
              {isPositive ? <ArrowUpIcon /> : <ArrowDownIcon />}
              <span className={styles.changeText}>
                {Math.abs(changePercentage)?.toFixed(2)}%
              </span>
            </div>
            <p className={styles.dateRange}>{dateRange}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
