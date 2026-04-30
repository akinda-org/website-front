import React, { useMemo } from "react";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";

import { useDividendSummary } from "../../../../../../../../api/services/financial-integration.hooks";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  divider: {
    height: "1px",
    backgroundColor: "var(--app-border)",
    margin: "16px 0 20px 0",
  },
  metricsContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(193px, 1fr))",
    gap: "24px",
    padding: "0 24px 24px 24px",
  },
  metricItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "120px",
  },
  metricLabel: {
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: "var(--app-text-muted)",
    marginBottom: "8px",
    textAlign: "center",
  },
  metricValue: {
    lineHeight: "38px",
    fontSize: "30px",
    fontWeight: 600,
    color: "var(--app-text-heading)",
    textAlign: "center",
  },
  statusMessageContainer: {
    padding: "0 24px 24px 24px",
  },
  statusMessage: {
    fontSize: "14px",
    lineHeight: "20px",
    color: "var(--app-text-muted)",
    textAlign: "center",
  },
  errorMessage: {
    color: "#DC2626",
  },
});

interface DividendSummaryProps {
  symbol?: string;
}

const formatPercentage = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return `${value?.toFixed(2)}%`;
};

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
};

export const DividendSummary: React.FC<DividendSummaryProps> = ({
  symbol = "AMZN",
}) => {
  const classes = useStyles();
  const { t } = useTranslation();

  const { data, isLoading, error } = useDividendSummary(
    {
      symbol,
    },
    {
      enabled: Boolean(symbol),
      refetchOnWindowFocus: false,
    }
  );

  const summary = data?.data;

  const dividendMetrics = useMemo(
    () => [
      {
        label: t("pages.topHalal.info.dividendSummary.divYieldFwd"),
        value: formatPercentage(summary?.divYield),
      },
      {
        label: t("pages.topHalal.info.dividendSummary.annualPayoutFwd"),
        value: formatCurrency(summary?.annualPayout),
      },
      {
        label: t("pages.topHalal.info.dividendSummary.payoutRatio"),
        value: formatPercentage(summary?.payoutRatio),
      },
      {
        label: t("pages.topHalal.info.dividendSummary.fiveYearGrowthRate"),
        value: formatPercentage(summary?.fiveYearGrowthRate),
      },
    ],
    [
      summary?.annualPayout,
      summary?.divYield,
      summary?.fiveYearGrowthRate,
      summary?.payoutRatio,
      t,
    ]
  );

  const shouldShowEmptyState = !isLoading && !error && !summary;

  if (data === null) return null;

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>{t("pages.topHalal.info.dividendSummary.title")}</h3>
        <div className={classes.divider} />
      </div>

      <div className={classes.metricsContainer}>
        {dividendMetrics.map((metric) => (
          <div key={metric.label} className={classes.metricItem}>
            <div className={classes.metricLabel}>{metric.label}</div>
            <div className={classes.metricValue}>
              {isLoading ? t("pages.common.loading") : metric.value}
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <div className={classes.statusMessageContainer}>
          <div className={`${classes.statusMessage} ${classes.errorMessage}`}>
            {t("pages.topHalal.info.dividendSummary.failed", {
              message: error.message,
            })}
          </div>
        </div>
      ) : null}

      {shouldShowEmptyState ? (
        <div className={classes.statusMessageContainer}>
          <div className={classes.statusMessage}>
            {t("pages.topHalal.info.dividendSummary.noData")}
          </div>
        </div>
      ) : null}
    </div>
  );
};
