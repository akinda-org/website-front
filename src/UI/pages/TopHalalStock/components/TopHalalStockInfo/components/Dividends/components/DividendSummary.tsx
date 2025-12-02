import React, { useMemo } from "react";
import { createUseStyles } from "react-jss";

import { Color } from "../../../../../../../../assets/colors";
import { useDividendSummary } from "../../../../../../../../api/services/financial-integration.hooks";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  divider: {
    height: "1px",
    backgroundColor: Color.border.secondary,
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
    color: Color.text.quaternary["500"],
    marginBottom: "8px",
    textAlign: "center",
  },
  metricValue: {
    lineHeight: "38px",
    fontSize: "30px",
    fontWeight: 600,
    color: "#181d27",
    textAlign: "center",
  },
  statusMessageContainer: {
    padding: "0 24px 24px 24px",
  },
  statusMessage: {
    fontSize: "14px",
    lineHeight: "20px",
    color: Color.text.quaternary[500],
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
        label: "Div Yield (FWD)",
        value: formatPercentage(summary?.divYield),
      },
      {
        label: "Annual Payout (FWD)",
        value: formatCurrency(summary?.annualPayout),
      },
      {
        label: "Payout Ratio",
        value: formatPercentage(summary?.payoutRatio),
      },
      {
        label: "5 Year Growth Rate",
        value: formatPercentage(summary?.fiveYearGrowthRate),
      },
    ],
    [
      summary?.annualPayout,
      summary?.divYield,
      summary?.fiveYearGrowthRate,
      summary?.payoutRatio,
    ]
  );

  const shouldShowEmptyState = !isLoading && !error && !summary;

  if (data === null) return null;

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Dividend Summary</h3>
        <div className={classes.divider} />
      </div>

      <div className={classes.metricsContainer}>
        {dividendMetrics.map((metric) => (
          <div key={metric.label} className={classes.metricItem}>
            <div className={classes.metricLabel}>{metric.label}</div>
            <div className={classes.metricValue}>
              {isLoading ? "Loading..." : metric.value}
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <div className={classes.statusMessageContainer}>
          <div className={`${classes.statusMessage} ${classes.errorMessage}`}>
            Error loading dividend summary: {error.message}
          </div>
        </div>
      ) : null}

      {shouldShowEmptyState ? (
        <div className={classes.statusMessageContainer}>
          <div className={classes.statusMessage}>
            No dividend data available
          </div>
        </div>
      ) : null}
    </div>
  );
};
