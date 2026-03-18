import React from "react";
import { Skeleton } from "antd";
import styles from "./PortfolioStats.module.css";
import type { PortfolioAnalyticsResponse } from "../../../../../api/services/portfolio.type";
import { usePortfoliosContext } from "../../Portfolios.context";
import { InfoCircleIcon } from "../../../../../assets/icons";

interface PortfolioStatsProps {
  analyticsData?: PortfolioAnalyticsResponse["data"];
  isLoading?: boolean;
}

export const PortfolioStats: React.FC<PortfolioStatsProps> = ({
  analyticsData,
  isLoading,
}) => {
  const { stocks } = usePortfoliosContext();

  if (!analyticsData && !isLoading) {
    return null;
  }

  const { total_portfolio_value, change_percentage, sum_wallet } =
    analyticsData || {
      total_portfolio_value: 0,
      change_percentage: 0,
      sum_wallet: 0,
    };

  const investedValue = Math.max(total_portfolio_value - sum_wallet, 0);
  const hasPortfolioValue = total_portfolio_value > 0;

  const totalPL = investedValue;
  const hasWallet = sum_wallet > 0;
  const totalPLPercent = hasWallet ? (totalPL / sum_wallet) * 100 : 0;

  const todayChangeValue = hasPortfolioValue
    ? (change_percentage / 100) * total_portfolio_value
    : 0;

  const isChangePositive = change_percentage >= 0;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value || 0);

  const formatPercent = (value: number) =>
    `${value > 0 ? "+" : ""}${value?.toFixed(2)}%`;

  return (
    <section className={styles.wrapper} aria-label="Portfolio statistics">
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Portfolio</span>
            <InfoCircleIcon className={styles.infoIcon} />
          </div>
          <div className={styles.cardBody}>
            <span className={styles.mainValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 80, height: 28 }}
                />
              ) : (
                formatCurrency(total_portfolio_value)
              )}
            </span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Total P/L</span>
            <InfoCircleIcon className={styles.infoIcon} />
          </div>
          <div className={styles.cardBody}>
            <span className={styles.mainValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 80, height: 28 }}
                />
              ) : (
                formatCurrency(totalPL)
              )}
            </span>
            {!isLoading && hasWallet && (
              <span
                className={
                  totalPL >= 0 ? styles.changePositive : styles.changeNegative
                }
              >
                {totalPL >= 0 ? "+" : "-"}
                {Math.abs(totalPLPercent)?.toFixed(2)}%
              </span>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Today Change</span>
            <InfoCircleIcon className={styles.infoIcon} />
          </div>
          <div className={styles.cardBody}>
            <span className={styles.mainValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 80, height: 28 }}
                />
              ) : (
                formatCurrency(todayChangeValue)
              )}
            </span>
            {!isLoading && (
              <span
                className={
                  isChangePositive
                    ? styles.changePositive
                    : styles.changeNegative
                }
              >
                {formatPercent(change_percentage ?? 0)}
              </span>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Total positions</span>
            <InfoCircleIcon className={styles.infoIcon} />
          </div>
          <div className={styles.cardBody}>
            <span className={styles.mainValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 60, height: 28 }}
                />
              ) : (
                stocks.length
              )}
            </span>
            {!isLoading && (
              <span className={styles.subValue}>+{stocks.length} holdings</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
