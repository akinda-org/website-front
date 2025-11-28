import React, { useMemo } from "react";
import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { useFinancialRatios } from "../../../../../../../../api/services/financial-integration.hooks";
import type { FinancialRatiosItem } from "../../../../../../../../api/services/financial-integration.type";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";

interface ValuationRatiosProps {
  symbol: string;
  period?: string;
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
  },

  chartBar: {
    backgroundColor: Color.brand[500],
    borderRadius: "20px",
    minWidth: "12px",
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
    return parsed.toFixed(2);
  }
  if (isNaN(value)) return "-";
  return value.toFixed(2);
};

// Helper function to format percentage
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return "-";
  return `${(value * 100).toFixed(2)}%`;
};

// Calculate Earnings Yield: 1 / priceToEarningsRatio
const calculateEarningsYield = (
  priceToEarningsRatio: number | null | undefined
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
const ChartCell: React.FC<{ values: number[]; classes: any }> = ({
  values,
  classes,
}) => {
  const validValues = values.filter((v) => !isNaN(v) && v !== null);
  const maxValue = validValues.length > 0 ? Math.max(...validValues) : 1;

  return (
    <div className={classes.chartCell}>
      {values.map((value, index) => {
        if (value === null || value === undefined || isNaN(value)) {
          return <div key={index} style={{ width: "12px", height: "12px" }} />;
        }
        const heightPercent = maxValue > 0 ? (value / maxValue) * 100 : 0;
        // Calculate actual height (max 72px - padding considerations)
        // Since chartCell has padding, we need to account for that
        // Available height is approximately 40px (72px - 32px padding)
        const availableHeight = 40;
        const height = Math.max((heightPercent / 100) * availableHeight, 3);
        return (
          <div
            key={index}
            className={classes.chartBar}
            style={{
              height: `${height}px`,
              width: "12px",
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
}) => {
  const classes = useStyles();

  const { data, isLoading, error } = useFinancialRatios({
    symbol,
    period,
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

    // Define metrics mapping
    const metrics = [
      {
        key: "priceToBookValue",
        label: "Price to Book Value",
        width: 630,
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToBookRatio),
      },
      {
        key: "priceToTangibleBookValue",
        label: "Price to Tangible Book Value",
        getValue: (item: FinancialRatiosItem) => {
          // According to documentation: Price to Tangible Book Value - tangibleBookValuePerShare
          // But tangibleBookValuePerShare is a per-share value, not a ratio
          // Calculate as: Price/Tangible Book = Price/Book * (Book/Tangible Book)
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
            // Price/Tangible Book = Price/Book * (Book/Tangible Book)
            const bookToTangibleRatio =
              item.bookValuePerShare / item.tangibleBookValuePerShare;
            return formatNumber(item.priceToBookRatio * bookToTangibleRatio);
          }
          return "-";
        },
      },
      {
        key: "priceToRevenue",
        label: "Price to Revenue",
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToSalesRatio),
      },
      {
        key: "priceToEarnings",
        label: "Price to Earnings",
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(item.priceToEarningsRatio),
      },
      {
        key: "dividendYield",
        label: "Dividend Yield",
        getValue: (item: FinancialRatiosItem) =>
          formatPercentage(item.dividendYield),
      },
      {
        key: "earningsYield",
        label: "Earnings Yield",
        getValue: (item: FinancialRatiosItem) =>
          formatPercentage(calculateEarningsYield(item.priceToEarningsRatio)),
      },
      {
        key: "evToInvestedCapital",
        label: "Enterprise Value to Invested Capital",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: enterpriseValue / investedCapital
          return formatNumber(item.evToInvestedCapital);
        },
      },
      {
        key: "evToRevenue",
        label: "Enterprise Value to Revenue",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: evToSales
          return formatNumber(item.evToSales);
        },
      },
      {
        key: "evToEBITDA",
        label: "Enterprise Value to EBITDA",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: evToEBITDA
          return formatNumber(item.evToEBITDA);
        },
      },
      {
        key: "evToEBIT",
        label: "Enterprise Value to EBIT",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: EV / EBIT
          return formatNumber(item.evToEBIT);
        },
      },
      {
        key: "evToOperatingCashFlow",
        label: "Enterprise Value to Operating Cash Flow",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: evToOperatingCashFlow
          return formatNumber(item.evToOperatingCashFlow);
        },
      },
      {
        key: "evToFreeCashFlow",
        label: "Enterprise Value to Free Cash Flow",
        getValue: (item: FinancialRatiosItem) => {
          // Direct value from backend: evToFreeCashFlow
          return formatNumber(item.evToFreeCashFlow);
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
        if (metric.key === "evToInvestedCapital") {
          // Direct value from backend: enterpriseValue / investedCapital
          const val = item.evToInvestedCapital;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "evToRevenue") {
          // Direct value from backend: evToSales
          const val = item.evToSales;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "evToEBITDA") {
          // Direct value from backend: evToEBITDA
          const val = item.evToEBITDA;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "evToEBIT") {
          // Direct value from backend: EV / EBIT
          const val = item.evToEBIT;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "evToOperatingCashFlow") {
          // Direct value from backend: evToOperatingCashFlow
          const val = item.evToOperatingCashFlow;
          if (val === null || val === undefined) return null;
          const numVal = typeof val === "string" ? parseFloat(val) : val;
          return numVal !== null && !isNaN(numVal) ? numVal : null;
        }
        if (metric.key === "evToFreeCashFlow") {
          // Direct value from backend: evToFreeCashFlow
          const val = item.evToFreeCashFlow;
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
        ...latestData.reduce((acc, item, index) => {
          acc[`year${index + 1}`] = metric.getValue(item);
          return acc;
        }, {} as Record<string, string>),
      };
    });
  }, [data]);

  const columns: ColumnsType<any> = useMemo(() => {
    const baseColumns: ColumnsType<any> = [
      {
        title: "",
        dataIndex: "metric",
        key: "metric",
        fixed: "left",
        width: 280,
        render: (text: string) => <div>{text}</div>,
      },
      {
        title: "",
        key: "chart",
        width: 72,
        render: (_: any, record: any) => (
          <ChartCell values={record.chart || []} classes={classes} />
        ),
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
          title: `FY ${item.fiscalYear}`,
          dataIndex: `year${index + 1}`,
          key: `year${index + 1}`,
          width: 87,
          render: (value: string) => <div>{value}</div>,
        });
      });
    }

    return baseColumns;
  }, [data]);

  // Handle error - show empty table for 400 errors (no data)
  if (error) {
    const is400Error =
      (error as any)?.response?.status === 400 ||
      (error as any)?.status === 400 ||
      error.message?.includes("400") ||
      error.message?.includes("status code 400");

    if (!is400Error) {
      return <div>Error loading valuation ratios: {error.message}</div>;
    }
  }

  return (
    <Table
      title={() => (
        <div style={{ padding: "12px 20px 8px" }}>Valuation Ratios</div>
      )}
      bordered
      columns={columns}
      dataSource={tableData}
      loading={isLoading}
      pagination={false}
      scroll={{ x: "max-content" }}
    />
  );
};
