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

// Calculate Enterprise Value to Revenue
// Using enterpriseValueMultiple and priceToSalesRatio relationship
// EV/Revenue ≈ Price/Sales * (EV/Market Cap ratio)
const calculateEVToRevenue = (
  enterpriseValueMultiple: number | null | undefined,
  priceToSalesRatio: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple)
  ) {
    return null;
  }
  // If we have enterpriseValueMultiple, we can approximate EV/Revenue
  // Enterprise Value Multiple is often calculated as EV/Revenue or similar
  // For now, we'll use enterpriseValueMultiple directly if available
  // Otherwise try to derive from priceToSalesRatio
  if (priceToSalesRatio && !isNaN(priceToSalesRatio) && priceToSalesRatio > 0) {
    // Approximate: EV/Revenue ≈ Price/Sales * (1 + Debt/Market Cap)
    // Simplified: use enterpriseValueMultiple if available
    return enterpriseValueMultiple;
  }
  return enterpriseValueMultiple;
};

// Calculate Enterprise Value to EBITDA
// Using enterpriseValueMultiple and ebitdaMargin
const calculateEVToEBITDA = (
  enterpriseValueMultiple: number | null | undefined,
  ebitdaMargin: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple) ||
    ebitdaMargin === null ||
    ebitdaMargin === undefined ||
    isNaN(ebitdaMargin) ||
    ebitdaMargin === 0
  ) {
    return null;
  }
  // EV/EBITDA = (EV/Revenue) / (EBITDA/Revenue)
  // EV/EBITDA = enterpriseValueMultiple / ebitdaMargin
  return enterpriseValueMultiple / ebitdaMargin;
};

// Calculate Enterprise Value to EBIT: EV / EBIT
const calculateEVToEBIT = (
  enterpriseValueMultiple: number | null | undefined,
  ebitMargin: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple) ||
    ebitMargin === null ||
    ebitMargin === undefined ||
    isNaN(ebitMargin) ||
    ebitMargin === 0
  ) {
    return null;
  }
  // EV/EBIT = (EV/Revenue) / (EBIT/Revenue)
  // EV/EBIT = enterpriseValueMultiple / ebitMargin
  return enterpriseValueMultiple / ebitMargin;
};

// Calculate Enterprise Value to NOPAT
// NOPAT = Net Operating Profit After Tax = EBIT * (1 - Tax Rate)
const calculateEVToNOPAT = (
  enterpriseValueMultiple: number | null | undefined,
  ebitMargin: number | null | undefined,
  effectiveTaxRate: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple) ||
    ebitMargin === null ||
    ebitMargin === undefined ||
    isNaN(ebitMargin) ||
    ebitMargin === 0
  ) {
    return null;
  }
  // NOPAT Margin = EBIT Margin * (1 - Tax Rate)
  const taxRate =
    effectiveTaxRate !== null &&
    effectiveTaxRate !== undefined &&
    !isNaN(effectiveTaxRate)
      ? effectiveTaxRate
      : 0.25; // Default tax rate if not available
  const nopatMargin = ebitMargin * (1 - taxRate);
  if (nopatMargin === 0) return null;
  // EV/NOPAT = (EV/Revenue) / (NOPAT/Revenue)
  return enterpriseValueMultiple / nopatMargin;
};

// Calculate Enterprise Value to Operating Cash Flow
const calculateEVToOperatingCashFlow = (
  enterpriseValueMultiple: number | null | undefined,
  operatingCashFlowSalesRatio: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple) ||
    operatingCashFlowSalesRatio === null ||
    operatingCashFlowSalesRatio === undefined ||
    isNaN(operatingCashFlowSalesRatio) ||
    operatingCashFlowSalesRatio === 0
  ) {
    return null;
  }
  // EV/OCF = (EV/Revenue) / (OCF/Revenue)
  return enterpriseValueMultiple / operatingCashFlowSalesRatio;
};

// Calculate Enterprise Value to Free Cash Flow
const calculateEVToFreeCashFlow = (
  enterpriseValueMultiple: number | null | undefined,
  operatingCashFlowSalesRatio: number | null | undefined,
  freeCashFlowOperatingCashFlowRatio: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple) ||
    operatingCashFlowSalesRatio === null ||
    operatingCashFlowSalesRatio === undefined ||
    isNaN(operatingCashFlowSalesRatio) ||
    operatingCashFlowSalesRatio === 0
  ) {
    return null;
  }
  // FCF/Revenue = (OCF/Revenue) * (FCF/OCF)
  const fcfSalesRatio =
    freeCashFlowOperatingCashFlowRatio &&
    !isNaN(freeCashFlowOperatingCashFlowRatio)
      ? operatingCashFlowSalesRatio * freeCashFlowOperatingCashFlowRatio
      : operatingCashFlowSalesRatio;

  if (fcfSalesRatio === 0) return null;
  // EV/FCF = (EV/Revenue) / (FCF/Revenue)
  return enterpriseValueMultiple / fcfSalesRatio;
};

// Calculate Enterprise Value to Invested Capital
// Invested Capital = Debt + Equity = Total Assets (approximately)
// We can approximate using debt and equity ratios
const calculateEVToInvestedCapital = (
  enterpriseValueMultiple: number | null | undefined,
  // debtToCapitalRatio: number | null | undefined,
  // debtToEquityRatio: number | null | undefined,
  assetTurnover: number | null | undefined
): number | null => {
  if (
    enterpriseValueMultiple === null ||
    enterpriseValueMultiple === undefined ||
    isNaN(enterpriseValueMultiple)
  ) {
    return null;
  }

  // Invested Capital ≈ Total Assets = Revenue / Asset Turnover
  // EV/Invested Capital = EV/Revenue * Revenue/Invested Capital
  // If we have assetTurnover, we can approximate: Revenue/Assets = Asset Turnover
  // So: EV/IC = EV/Revenue * Asset Turnover

  if (
    assetTurnover !== null &&
    assetTurnover !== undefined &&
    !isNaN(assetTurnover) &&
    assetTurnover > 0
  ) {
    // Approximate: EV/Invested Capital = EV/Revenue * Asset Turnover
    // This assumes Invested Capital ≈ Total Assets
    return enterpriseValueMultiple * assetTurnover;
  }

  // Alternative calculation using debt ratios if available
  // If we have debtToCapitalRatio, we can estimate capital structure
  // But without absolute values, it's difficult to calculate precisely
  return null;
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
          const result = calculateEVToInvestedCapital(
            item.enterpriseValueMultiple,
            item.debtToCapitalRatio
            // item.debtToEquityRatio,
            // item.assetTurnover
          );
          return formatNumber(result);
        },
      },
      {
        key: "evToRevenue",
        label: "Enterprise Value to Revenue",
        getValue: (item: FinancialRatiosItem) => {
          // According to documentation: Enterprise Value to Revenue - evToSalesTTM
          if (item.evToSalesTTM !== null && item.evToSalesTTM !== undefined) {
            return formatNumber(item.evToSalesTTM);
          }
          // Fallback to calculation if TTM value not available
          return formatNumber(
            calculateEVToRevenue(
              item.enterpriseValueMultiple,
              item.priceToSalesRatio
            )
          );
        },
      },
      {
        key: "evToEBITDA",
        label: "Enterprise Value to EBITDA",
        getValue: (item: FinancialRatiosItem) => {
          // According to documentation: Enterprise Value to EBITDA - evToEBITDATTM
          if (item.evToEBITDATTM !== null && item.evToEBITDATTM !== undefined) {
            return formatNumber(item.evToEBITDATTM);
          }
          // Fallback to calculation if TTM value not available
          return formatNumber(
            calculateEVToEBITDA(item.enterpriseValueMultiple, item.ebitdaMargin)
          );
        },
      },
      {
        key: "evToEBIT",
        label: "Enterprise Value to EBIT",
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(
            calculateEVToEBIT(item.enterpriseValueMultiple, item.ebitMargin)
          ),
      },
      {
        key: "evToNOPAT",
        label: "Enterprise Value to NOPAT",
        getValue: (item: FinancialRatiosItem) =>
          formatNumber(
            calculateEVToNOPAT(
              item.enterpriseValueMultiple,
              item.ebitMargin,
              item.effectiveTaxRate
            )
          ),
      },
      {
        key: "evToOperatingCashFlow",
        label: "Enterprise Value to Operating Cash Flow",
        getValue: (item: FinancialRatiosItem) => {
          // According to documentation: Enterprise Value to Operating Cash Flow - evToOperatingCashFlowTTM
          if (
            item.evToOperatingCashFlowTTM !== null &&
            item.evToOperatingCashFlowTTM !== undefined
          ) {
            return formatNumber(item.evToOperatingCashFlowTTM);
          }
          // Fallback to calculation if TTM value not available
          return formatNumber(
            calculateEVToOperatingCashFlow(
              item.enterpriseValueMultiple,
              item.operatingCashFlowSalesRatio
            )
          );
        },
      },
      {
        key: "evToFreeCashFlow",
        label: "Enterprise Value to Free Cash Flow",
        getValue: (item: FinancialRatiosItem) => {
          // According to documentation: Enterprise Value to Free Cash Flow - evToFreeCashFlowTTM
          if (
            item.evToFreeCashFlowTTM !== null &&
            item.evToFreeCashFlowTTM !== undefined
          ) {
            return formatNumber(item.evToFreeCashFlowTTM);
          }
          // Fallback to calculation if TTM value not available
          return formatNumber(
            calculateEVToFreeCashFlow(
              item.enterpriseValueMultiple,
              item.operatingCashFlowSalesRatio,
              item.freeCashFlowOperatingCashFlowRatio
            )
          );
        },
      },
    ];

    return metrics.map((metric) => {
      const values = latestData.map((item) => {
        const value = metric.getValue(item);
        return value === "-" ? null : parseFloat(value);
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
