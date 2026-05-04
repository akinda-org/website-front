import React, { useMemo } from "react";
import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { useFinancialRatios } from "../../../../../../../../api/services/financial-integration.hooks";
import type { FinancialRatiosItem } from "../../../../../../../../api/services/financial-integration.type";
import { createUseStyles } from "react-jss";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";
import { useTranslation } from "react-i18next";

interface ValuationRatiosProps {
  symbol: string;
  period?: string;
  tabAccessToken?: string;
}

const useStyles = createUseStyles({
  chartCell: {
    padding: "16px 24px",
    display: "flex",
    gap: "2px",
    alignItems: "flex-end",
    justifyContent: "center",
    width: "72px",
    height: "72px",
    boxSizing: "border-box",
    margin: "0 auto",
    "@media (max-width: 991px)": {
      padding: "8px 12px",
      width: "48px",
      height: "48px",
    },
  },

  chartBar: {
    backgroundColor: "var(--app-brand)",
    borderRadius: "20px",
    minWidth: "12px",
    "@media (max-width: 991px)": {
      minWidth: "8px",
      borderRadius: "12px",
    },
  },
  tableTitle: {
    padding: "12px 20px 8px",
    color: "var(--app-text-heading)",
    fontWeight: 600,
    fontSize: "18px",
    "@media (max-width: 991px)": {
      padding: "8px 12px 4px",
      fontSize: "14px",
    },
  },
});

// Helper function to format number with 2 decimal places
// Also handles string values (e.g., "-" from API)
const formatNumber = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return "-";
  if (typeof value === "string") {
    // If it's already a string (like "-"), return as is
    if (value === "-" || value.trim() === "") return "-";
    // Try to parse string number
    const parsed = parseFloat(value);
    if (isNaN(parsed)) return "-";
    return parsed?.toFixed(2);
  }
  if (isNaN(value)) return "-";
  return value?.toFixed(2);
};

// Helper function to format percentage
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return "-";
  return `${(value * 100)?.toFixed(2)}%`;
};

// Calculate Earnings Yield: 1 / priceToEarningsRatio
const calculateEarningsYield = (
  priceToEarningsRatio: number | null | undefined,
): number | null => {
  if (
    priceToEarningsRatio === null ||
    priceToEarningsRatio === undefined ||
    priceToEarningsRatio === 0 ||
    isNaN(priceToEarningsRatio)
  )
    return null;
  return 1 / priceToEarningsRatio;
};

// Chart component for visualization (placeholder - can be enhanced later)
const ChartCell: React.FC<{
  values: number[];
  classes: any;
  isMobile?: boolean;
}> = ({ values, classes, isMobile = false }) => {
  const validValues = values.filter((v) => !isNaN(v) && v !== null);
  const maxValue = validValues.length > 0 ? Math.max(...validValues) : 1;

  return (
    <div className={classes.chartCell}>
      {values.map((value, index) => {
        if (value === null || value === undefined || isNaN(value)) {
          return (
            <div
              key={index}
              style={{
                width: isMobile ? "8px" : "12px",
                height: isMobile ? "8px" : "12px",
              }}
            />
          );
        }
        const heightPercent = maxValue > 0 ? (value / maxValue) * 100 : 0;
        // Calculate actual height (max 72px - padding considerations)
        // Since chartCell has padding, we need to account for that
        // Available height is approximately 40px (72px - 32px padding) on desktop, 24px on mobile (48px - 16px padding)
        const availableHeight = isMobile ? 24 : 40;
        const height = Math.max((heightPercent / 100) * availableHeight, 3);
        return (
          <div
            key={index}
            className={classes.chartBar}
            style={{
              height: `${height}px`,
              width: isMobile ? "8px" : "12px",
            }}
          />
        );
      })}
    </div>
  );
};

export const ValuationRatios: React.FC<ValuationRatiosProps> = ({
  symbol,
  period = "annual",
  tabAccessToken,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  const { data, isLoading, error } = useFinancialRatios({
    symbol,
    period,
    tabAccessToken,
  });

  const tableData = useMemo(() => {
    if (!data?.data || !Array.isArray(data.data) || data.data.length === 0) {
      return [];
    }

    // Sort data by fiscalYear descending
    const sortedData = [...data.data].sort((a, b) => {
      const aYear = parseInt(a.fiscalYear) || 0;
      const bYear = parseInt(b.fiscalYear) || 0;
      return bYear - aYear;
    });

    // Get latest 4 years
    const latestData = sortedData.slice(0, 4);

    const metrics = [
      {
        key: "priceToBookValue",
        label: t("pages.topHalal.info.valuation.metrics.priceToBookValue"),
        width: 630,
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToBookRatio),
      },
      {
        key: "priceToTangibleBookValue",
        label: t(
          "pages.topHalal.info.valuation.metrics.priceToTangibleBookValue",
        ),
        getValue: (item: FinancialRatiosItem) => {
          if (
            item.priceToBookRatio !== null &&
            item.priceToBookRatio !== undefined &&
            !isNaN(item.priceToBookRatio) &&
            item.bookValuePerShare !== null &&
            item.bookValuePerShare !== undefined &&
            !isNaN(item.bookValuePerShare) &&
            item.tangibleBookValuePerShare !== null &&
            item.tangibleBookValuePerShare !== undefined &&
            !isNaN(item.tangibleBookValuePerShare) &&
            item.tangibleBookValuePerShare !== 0
          ) {
            const bookToTangibleRatio =
              item.bookValuePerShare / item.tangibleBookValuePerShare;
            return formatNumber(item.priceToBookRatio * bookToTangibleRatio);
          }
          return "-";
        },
      },
      {
        key: "priceToRevenue",
        label: t("pages.topHalal.info.valuation.metrics.priceToRevenue"),
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToSalesRatio),
      },
      {
        key: "priceToEarnings",
        label: t("pages.topHalal.info.valuation.metrics.priceToEarnings"),
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToEarningsRatio),
      },
      {
        key: "dividendYield",
        label: t("pages.topHalal.info.valuation.metrics.dividendYield"),
        getValue: (item: FinancialRatiosItem) =>
          formatPercentage(item.dividendYield),
      },
      {
        key: "earningsYield",
        label: t("pages.topHalal.info.valuation.metrics.earningsYield"),
        getValue: (item: FinancialRatiosItem) =>
          formatPercentage(calculateEarningsYield(item.priceToEarningsRatio)),
      },
      {
        key: "enterpriseValueToInvestedCapital",
        label: t(
          "pages.topHalal.info.valuation.metrics.enterpriseValueToInvestedCapital",
        ),
        getValue: (item: FinancialRatiosItem) => {
          // New field from backend: enterpriseValueToInvestedCapital
          return formatNumber(item.enterpriseValueToInvestedCapital);
        },
      },
      {
        key: "enterpriseValueToRevenue",
        label: t(
          "pages.topHalal.info.valuation.metrics.enterpriseValueToRevenue",
        ),
        getValue: (item: FinancialRatiosItem) => {
          // New field from backend: enterpriseValueToRevenue
          return formatNumber(item.enterpriseValueToRevenue);
        },
      },
      {
        key: "enterpriseValueToEBITDA",
        label: t(
          "pages.topHalal.info.valuation.metrics.enterpriseValueToEBITDA",
        ),
        getValue: (item: FinancialRatiosItem) => {
          // New field from backend: enterpriseValueToEBITDA
          return formatNumber(item.enterpriseValueToEBITDA);
        },
      },
      {
        key: "enterpriseValueToOperatingCashFlow",
        label: t(
          "pages.topHalal.info.valuation.metrics.enterpriseValueToOperatingCashFlow",
        ),
        getValue: (item: FinancialRatiosItem) => {
          // New field from backend: enterpriseValueToOperatingCashFlow
          return formatNumber(item.enterpriseValueToOperatingCashFlow);
        },
      },
      {
        key: "enterpriseValueToFreeCashFlow",
        label: t(
          "pages.topHalal.info.valuation.metrics.enterpriseValueToFreeCashFlow",
        ),
        getValue: (item: FinancialRatiosItem) => {
          // New field from backend: enterpriseValueToFreeCashFlow
          return formatNumber(item.enterpriseValueToFreeCashFlow);
        },
      },
    ];

    return metrics.map((metric) => {
      // Get raw numeric values for chart (before formatting)
      const values = latestData.map((item) => {
        // For percentage metrics, get the raw percentage value
        if (metric.key === "dividendYield") {
          const val = item.dividendYield;
          return val !== null && val !== undefined && !isNaN(val) ? val : null;
        }
        if (metric.key === "earningsYield") {
          const val = calculateEarningsYield(item.priceToEarningsRatio);
          return val !== null ? val : null;
        }

        // For other metrics, get the raw numeric value
        if (metric.key === "priceToBookValue") {
          const val = item.priceToBookRatio;
          return val !== null && val !== undefined && !isNaN(val) ? val : null;
        }
        if (metric.key === "priceToTangibleBookValue") {
          if (
            item.priceToBookRatio !== null &&
            item.priceToBookRatio !== undefined &&
            !isNaN(item.priceToBookRatio) &&
            item.bookValuePerShare !== null &&
            item.bookValuePerShare !== undefined &&
            !isNaN(item.bookValuePerShare) &&
            item.tangibleBookValuePerShare !== null &&
            item.tangibleBookValuePerShare !== undefined &&
            !isNaN(item.tangibleBookValuePerShare) &&
            item.tangibleBookValuePerShare !== 0
          ) {
            const bookToTangibleRatio =
              item.bookValuePerShare / item.tangibleBookValuePerShare;
            return item.priceToBookRatio * bookToTangibleRatio;
          }
          return null;
        }
        if (metric.key === "priceToRevenue") {
          const val = item.priceToSalesRatio;
          return val !== null && val !== undefined && !isNaN(val) ? val : null;
        }
        if (metric.key === "priceToEarnings") {
          const val = item.priceToEarningsRatio;
          return val !== null && val !== undefined && !isNaN(val) ? val : null;
        }
        if (metric.key === "enterpriseValueToInvestedCapital") {
          // Direct value from backend: enterpriseValueToInvestedCapital
          const val = item.enterpriseValueToInvestedCapital;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "enterpriseValueToRevenue") {
          // Direct value from backend: enterpriseValueToRevenue
          const val = item.enterpriseValueToRevenue;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "enterpriseValueToEBITDA") {
          // Direct value from backend: enterpriseValueToEBITDA
          const val = item.enterpriseValueToEBITDA;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "enterpriseValueToOperatingCashFlow") {
          // Direct value from backend: enterpriseValueToOperatingCashFlow
          const val = item.enterpriseValueToOperatingCashFlow;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "enterpriseValueToFreeCashFlow") {
          // Direct value from backend: enterpriseValueToFreeCashFlow
          const val = item.enterpriseValueToFreeCashFlow;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        return null;
      });

      return {
        key: metric.key,
        metric: metric.label,
        chart: values,
        ...latestData.reduce(
          (acc, item, index) => {
            acc[`year${index + 1}`] = metric.getValue(item);
            return acc;
          },
          {} as Record<string, string>,
        ),
      };
    });
  }, [data, t]);

  const columns: ColumnsType<any> = useMemo(() => {
    const baseColumns: ColumnsType<any> = [
      {
        title: "",
        dataIndex: "metric",
        key: "metric",
        fixed: "left",
        width: isMobile ? 180 : 280,
        render: (text: string) => (
          <div
            style={{
              fontSize: isMobile ? "12px" : "14px",
              color: "var(--app-text-heading)",
            }}
          >
            {text}
          </div>
        ),
        onHeaderCell: () => ({
          style: {
            whiteSpace: "normal",
          },
        }),
      },
      {
        title: "",
        key: "chart",
        width: isMobile ? 48 : 72,
        render: (_: any, record: any) => (
          <ChartCell
            values={record.chart || []}
            classes={classes}
            isMobile={isMobile}
          />
        ),
        onHeaderCell: () => ({
          style: {
            whiteSpace: "nowrap",
          },
        }),
      },
    ];

    // Add year columns dynamically
    if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
      const sortedData = [...data.data].sort((a, b) => {
        const aYear = parseInt(a.fiscalYear) || 0;
        const bYear = parseInt(b.fiscalYear) || 0;
        return bYear - aYear;
      });

      const latestYears = sortedData.slice(0, 4);

      latestYears.forEach((_item, index) => {
        const item = latestYears[index];
        baseColumns.push({
          title: t("pages.topHalal.info.financials.fyPeriod", {
            period: item.fiscalYear,
          }),
          dataIndex: `year${index + 1}`,
          key: `year${index + 1}`,
          width: isMobile ? 60 : 87,
          render: (value: string) => (
            <div
              style={{
                fontSize: isMobile ? "12px" : "14px",
                whiteSpace: "nowrap",
                color: "var(--app-text-heading)",
              }}
            >
              {value}
            </div>
          ),
          onHeaderCell: () => ({
            style: {
              whiteSpace: "nowrap",
            },
          }),
        });
      });
    }

    return baseColumns;
  }, [data, isMobile, classes, t]);

  // Handle error - show empty table for 400 errors (no data)
  if (error) {
    const is400Error =
      (error as any)?.response?.status === 400 ||
      (error as any)?.status === 400 ||
      error.message?.includes("400") ||
      error.message?.includes("status code 400");

    if (!is400Error) {
      return (
        <div>
          {t("pages.topHalal.info.valuation.failed", { message: error.message })}
        </div>
      );
    }
  }

  return (
    <Table
      title={() => <div className={classes.tableTitle}>{t("pages.topHalal.info.valuation.title")}</div>}
      bordered
      columns={columns}
      dataSource={tableData}
      loading={isLoading}
      pagination={false}
      scroll={{ x: isMobile ? 200 : "max-content" }}
      size={isMobile ? "small" : "middle"}
    />
  );
};
