import React from "react";
import { Skeleton } from "antd";
import { useTranslation } from "react-i18next";
import styles from "./PortfolioStats.module.css";
import type { PortfolioAnalyticsResponse } from "../../../../../api/services/portfolio.type";
import { usePortfoliosContext } from "../../Portfolios.context";

interface PortfolioStatsProps {
  analyticsData?: PortfolioAnalyticsResponse["data"];
  isLoading?: boolean;
}

export const PortfolioStats: React.FC<PortfolioStatsProps> = ({
  analyticsData,
  isLoading,
}) => {
  const { t } = useTranslation();
  const { stocksPagination } = usePortfoliosContext();

  if (!analyticsData && !isLoading) {
    return null;
  }

  const {
    total_portfolio_value,
    change_percentage,
    sum_wallet,
    today_profit_loss_amount,
    today_profit_loss_percentage,
  } = analyticsData || {
    total_portfolio_value: 0,
    change_percentage: 0,
    sum_wallet: 0,
    today_profit_loss_amount: 0,
    today_profit_loss_percentage: 0,
  };

  const investedValue = sum_wallet;

  const totalPL = investedValue;

  const isTotalChangePositive = change_percentage >= 0;
  const isTodayChangePositive = today_profit_loss_percentage >= 0;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value || 0);

  const formatPercent = (value: number) =>
    `${value > 0 ? "+" : ""}${value?.toFixed(2)}%`;

  const updatedAtText = `Upd: Today, ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}`;

  return (
    <section
      className={styles.wrapper}
      aria-label={t("pages.portfolios.stats.ariaLabel")}
    >
      <div className={styles.metricGroup}>
        <div className={styles.metricItem}>
          <span className={styles.metricTitle}>
            {t("pages.portfolios.stats.portfolio")}
          </span>
          <div className={styles.metricContent}>
            <span className={styles.metricValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 96, height: 24 }}
                />
              ) : (
                formatCurrency(total_portfolio_value)
              )}
            </span>
            {!isLoading && (
              <span className={styles.metricSubText}>{updatedAtText}</span>
            )}
          </div>
        </div>

        <div className={styles.metricItem}>
          <span className={styles.metricTitle}>
            {t("pages.portfolios.stats.totalPL")}
          </span>
          <div className={styles.metricContent}>
            <span className={styles.metricValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 96, height: 24 }}
                />
              ) : (
                formatCurrency(totalPL)
              )}
            </span>
            {!isLoading && (
              <span
                className={
                  isTotalChangePositive
                    ? styles.metricPositive
                    : styles.metricNegative
                }
              >
                {change_percentage >= 0 ? "+" : "-"}
                {Math.abs(change_percentage)?.toFixed(2)}%
              </span>
            )}
          </div>
        </div>

        <div className={styles.metricItem}>
          <span className={styles.metricTitle}>
            {t("pages.portfolios.stats.todayChange")}
          </span>
          <div className={styles.metricContent}>
            <span className={styles.metricValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 96, height: 24 }}
                />
              ) : (
                formatCurrency(today_profit_loss_amount)
              )}
            </span>
            {!isLoading && today_profit_loss_percentage !== 0 && (
              <span
                className={
                  isTodayChangePositive
                    ? styles.metricPositive
                    : styles.metricNegative
                }
              >
                {formatPercent(today_profit_loss_percentage ?? 0)}
              </span>
            )}
          </div>
        </div>

        <div className={styles.metricItem}>
          <span className={styles.metricTitle}>
            {t("pages.portfolios.stats.totalPositions")}
          </span>
          <div className={styles.metricContent}>
            <span className={styles.metricValue}>
              {isLoading ? (
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 48, height: 24 }}
                />
              ) : (
                (stocksPagination?.total ?? 0)
              )}
            </span>
            {!isLoading &&
              stocksPagination?.total &&
              stocksPagination?.total > 0 && (
                <span className={styles.metricPositive}>
                  +{stocksPagination?.total ?? 0} holdings
                </span>
              )}
          </div>
        </div>
      </div>
    </section>
  );
};
