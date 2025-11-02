import React, { useMemo, useState } from "react";
import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import {
  useIncomeStatement,
  useBalanceSheet,
  useCashFlowStatement,
  useRatios,
} from "../../../../../../../../api/services/financial-integration.hooks";
import type {
  IncomeStatementItem,
  BalanceSheetItem,
  CashFlowStatementItem,
  RatiosItem,
} from "../../../../../../../../api/services/financial-integration.type";
import { FinancialsTableTitle } from "./FinancialsTableTitle";
import { TextTableValue } from "../../../../../../../components/TableValues/TextTableValue/TextTableValue";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";

interface FinancialsTableProps {
  symbol: string;
  period?: string;
  companyName?: string;
}

type ReportType = "Income" | "Balance Sheet" | "Cash Flow" | "Ratios";

const useStyles = createUseStyles({
  metricCell: {
    backgroundColor: "#FAFAFA",
    fontWeight: "500",
    color: Color.text.secondary[700],
  },
  valueCell: {
    color: Color.text.tertiary[600],
  },
  positiveChange: {
    color: "#079455",
  },
  negativeChange: {
    color: "#EF4444",
  },
});

// Helper function to format numbers in millions
const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "-";
  // Convert to millions and format
  const millions = value / 1_000_000;
  return millions.toLocaleString("en-US", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
};

// Helper function to format date
const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
};

// Helper function to format percentage
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return "-";
  const formatted = `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  return formatted;
};

// Helper function to calculate percentage change between two values
const calculatePercentageChange = (
  current: number | null | undefined,
  previous: number | null | undefined
): number | null => {
  if (
    current === null ||
    current === undefined ||
    previous === null ||
    previous === undefined ||
    previous === 0
  )
    return null;
  return ((current - previous) / previous) * 100;
};

export const FinancialsTable: React.FC<FinancialsTableProps> = ({
  symbol,
  companyName,
}) => {
  const classes = useStyles();
  const [selectedPeriod, setSelectedPeriod] = useState("Annual");
  const [selectedReportType, setSelectedReportType] =
    useState<ReportType>("Income");

  // Map UI period names to API period values
  const getApiPeriod = (uiPeriod: string): string => {
    const periodMap: Record<string, string> = {
      Annual: "annual",
      Quarterly: "quarterly",
      TTM: "ttm",
    };
    return periodMap[uiPeriod] || "annual";
  };

  const apiPeriod = getApiPeriod(selectedPeriod);

  // Fetch data based on report type - only enable the active query
  const incomeStatementQuery = useIncomeStatement(
    {
      symbol,
      period: apiPeriod,
    },
    {
      enabled: selectedReportType === "Income" && !!symbol && !!apiPeriod,
    }
  );

  const balanceSheetQuery = useBalanceSheet(
    {
      symbol,
      period: apiPeriod,
    },
    {
      enabled:
        selectedReportType === "Balance Sheet" && !!symbol && !!apiPeriod,
    }
  );

  const cashFlowQuery = useCashFlowStatement(
    {
      symbol,
      period: apiPeriod,
    },
    {
      enabled: selectedReportType === "Cash Flow" && !!symbol && !!apiPeriod,
    }
  );

  const ratiosQuery = useRatios(
    {
      symbol,
      period: apiPeriod,
    },
    {
      enabled: selectedReportType === "Ratios" && !!symbol && !!apiPeriod,
    }
  );

  // Get active query based on report type
  const getActiveData = () => {
    switch (selectedReportType) {
      case "Income":
        return incomeStatementQuery;
      case "Balance Sheet":
        return balanceSheetQuery;
      case "Cash Flow":
        return cashFlowQuery;
      case "Ratios":
        return ratiosQuery;
      default:
        return incomeStatementQuery;
    }
  };

  const { data, isLoading, error } = getActiveData();

  // Define metrics for Balance Sheet
  const getBalanceSheetMetrics = (
    data: BalanceSheetItem,
    previousData?: BalanceSheetItem
  ) => {
    const cashGrowth =
      previousData?.cashAndCashEquivalents !== undefined
        ? calculatePercentageChange(
            data.cashAndCashEquivalents,
            previousData.cashAndCashEquivalents
          )
        : null;

    return [
      {
        key: "fiscalYear",
        label: "Fiscal year",
        getValue: () => data.fiscalYear || "-",
      },
      {
        key: "periodEnding",
        label: "Period ending",
        getValue: () => formatDate(data.acceptedDate),
      },
      {
        key: "cashAndCashEquivalents",
        label: "Cash & equivalents",
        getValue: () => formatNumber(data.cashAndCashEquivalents),
      },
      {
        key: "shortTermInvestments",
        label: "Short - Term investment",
        getValue: () => formatNumber(data.shortTermInvestments),
      },
      {
        key: "cashAndShortTermInvestments",
        label: "Cash - short term investment",
        getValue: () => formatNumber(data.cashAndShortTermInvestments),
      },
      {
        key: "cashGrows",
        label: "Cash grows",
        getValue: () => formatPercentage(cashGrowth),
        isPercentage: true,
        percentageValue: cashGrowth,
      },
      {
        key: "accountsReceivables",
        label: "Accounts receivable",
        getValue: () => formatNumber(data.accountsReceivables),
      },
      {
        key: "otherReceivables",
        label: "Other receivable",
        getValue: () => formatNumber(data.otherReceivables),
      },
      {
        key: "netReceivables",
        label: "Receivable",
        getValue: () => formatNumber(data.netReceivables),
      },
      {
        key: "inventory",
        label: "Inventory",
        getValue: () => formatNumber(data.inventory),
      },
      {
        key: "prepaids",
        label: "Prepaid expenses",
        getValue: () => formatNumber(data.prepaids),
      },
      {
        key: "restrictedCash",
        label: "Restricted cash",
        getValue: () => "-", // Not available in API
      },
      {
        key: "totalCurrentAssets",
        label: "Total current assets",
        getValue: () => formatNumber(data.totalCurrentAssets),
      },
    ];
  };

  // Define metrics for Cash Flow Statement
  const getCashFlowMetrics = (data: CashFlowStatementItem) => {
    return [
      {
        key: "fiscalYear",
        label: "Fiscal Year",
        getValue: () => data.fiscalYear || "-",
      },
      {
        key: "periodEnding",
        label: "Period Ending",
        getValue: () => formatDate(data.acceptedDate),
      },
      {
        key: "netIncome",
        label: "Net income",
        getValue: () => formatNumber(data.netIncome),
      },
      {
        key: "depreciationAndAmortization",
        label: "Depreciation & Amortization",
        getValue: () => formatNumber(data.depreciationAndAmortization),
      },
      {
        key: "assetWritedown",
        label: "Asset Writedown & Restructuring Costs",
        getValue: () => "-", // Not available in API
      },
      {
        key: "stockBasedCompensation",
        label: "Stock-Based Compensation",
        getValue: () => formatNumber(data.stockBasedCompensation),
      },
      {
        key: "otherNonCashItems",
        label: "Other Operating Activities",
        getValue: () => formatNumber(data.otherNonCashItems),
      },
      {
        key: "accountsReceivables",
        label: "Change in Accounts Receivable",
        getValue: () => formatNumber(data.accountsReceivables),
      },
      {
        key: "inventory",
        label: "Change inventory",
        getValue: () => formatNumber(data.inventory),
      },
      {
        key: "accountsPayables",
        label: "Change in Accounts Payable",
        getValue: () => formatNumber(data.accountsPayables),
      },
      {
        key: "changeInUnearnedRevenue",
        label: "Change in Unearned Revenue",
        getValue: () => "-", // Not available in API
      },
      {
        key: "otherNetOperatingAssets",
        label: "Change in Other Net Operating Assets",
        getValue: () => "-", // Not available in API
      },
      {
        key: "operatingCashFlow",
        label: "Operating Cash Flow",
        getValue: () => formatNumber(data.operatingCashFlow),
      },
    ];
  };

  // Define metrics for Ratios
  const getRatiosMetrics = (data: RatiosItem) => {
    return [
      {
        key: "fiscalYear",
        label: "Fiscal Year",
        getValue: () => data.fiscalYear || "-",
      },
      {
        key: "periodEnding",
        label: "Period Ending",
        getValue: () => formatDate(data.date),
      },
      {
        key: "marketCap",
        label: "Market Capitalization",
        getValue: () => "-", // Not available in API
      },
      {
        key: "marketCapGrowth",
        label: "Market Cap Growth",
        getValue: () => "-", // Not available in API
      },
      {
        key: "enterpriseValueMultiple",
        label: "Enterprise Value",
        getValue: () => formatNumber(data.enterpriseValueMultiple * 1_000_000),
      },
      {
        key: "lastClosePrice",
        label: "Last Close Price",
        getValue: () => "-", // Not available in API
      },
      {
        key: "priceToEarningsRatio",
        label: "PE Ratio",
        getValue: () => data.priceToEarningsRatio?.toFixed(2) || "-",
      },
      {
        key: "forwardPriceToEarningsGrowthRatio",
        label: "Forward PE",
        getValue: () =>
          data.forwardPriceToEarningsGrowthRatio?.toFixed(2) || "-",
      },
      {
        key: "priceToSalesRatio",
        label: "PS Ratio",
        getValue: () => data.priceToSalesRatio?.toFixed(2) || "-",
      },
      {
        key: "priceToBookRatio",
        label: "PB Ratio",
        getValue: () => data.priceToBookRatio?.toFixed(2) || "-",
      },
      {
        key: "priceToTangibleBookRatio",
        label: "P/TBV Ratio",
        getValue: () => "-", // Not available in API
      },
      {
        key: "priceToFreeCashFlowRatio",
        label: "P/FCF Ratio",
        getValue: () => data.priceToFreeCashFlowRatio?.toFixed(2) || "-",
      },
      {
        key: "priceToOperatingCashFlowRatio",
        label: "P/OCF Ratio",
        getValue: () => data.priceToOperatingCashFlowRatio?.toFixed(2) || "-",
      },
    ];
  };

  // Transform data into table format
  const tableData = useMemo(() => {
    if (!data?.data) return [];

    let metrics: Array<{
      key: string;
      label: string;
      getValue: () => string;
      isPercentage?: boolean;
      percentageValue?: number | null;
    }> = [];

    switch (selectedReportType) {
      case "Balance Sheet":
        if ("cashAndCashEquivalents" in data.data) {
          metrics = getBalanceSheetMetrics(data.data as BalanceSheetItem);
        }
        break;
      case "Cash Flow":
        if ("netIncome" in data.data) {
          metrics = getCashFlowMetrics(data.data as CashFlowStatementItem);
        }
        break;
      case "Ratios":
        if ("priceToEarningsRatio" in data.data) {
          metrics = getRatiosMetrics(data.data as RatiosItem);
        }
        break;
      case "Income":
      default:
        // Keep existing Income Statement logic with all metrics
        if (Array.isArray(data.data) && data.data.length > 0) {
          const incomeData = data.data as IncomeStatementItem[];
          const groupedData = incomeData.reduce((acc, item) => {
            const fiscalYear = item.fiscalYear || item.period || "Unknown";
            if (!acc[fiscalYear]) {
              acc[fiscalYear] = item;
            } else {
              // Keep the most recent entry based on date
              const existingDate = acc[fiscalYear].date
                ? new Date(acc[fiscalYear].date).getTime()
                : 0;
              const newDate = item.date ? new Date(item.date).getTime() : 0;
              if (newDate > existingDate) {
                acc[fiscalYear] = item;
              }
            }
            return acc;
          }, {} as Record<string, IncomeStatementItem>);

          const fiscalYears = Object.keys(groupedData).sort((a, b) => {
            if (a === "TTM") return -1;
            if (b === "TTM") return 1;
            const aNum = parseInt(a) || 0;
            const bNum = parseInt(b) || 0;
            return bNum - aNum;
          });

          const incomeMetrics = [
            {
              key: "fiscalYear",
              label: "Fiscal Year",
              getValue: (item: IncomeStatementItem) => item.fiscalYear || "-",
            },
            {
              key: "date",
              label: "Period Ending",
              getValue: (item: IncomeStatementItem) => formatDate(item.date),
            },
            {
              key: "revenue",
              label: "Revenue",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.revenue),
            },
            {
              key: "revenueGrowth",
              label: "Revenue Growth (YoY)",
              getValue: () => "-", // Would need previous year data
            },
            {
              key: "costOfRevenue",
              label: "Cost of Revenue",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.costOfRevenue),
            },
            {
              key: "grossProfit",
              label: "Gross Profit",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.grossProfit),
            },
            {
              key: "sellingGeneralAndAdministrativeExpenses",
              label: "Selling, General & Admin",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.sellingGeneralAndAdministrativeExpenses),
            },
            {
              key: "researchAndDevelopmentExpenses",
              label: "Research & Development",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.researchAndDevelopmentExpenses),
            },
            {
              key: "operatingExpenses",
              label: "Operating Expenses",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.operatingExpenses),
            },
            {
              key: "operatingIncome",
              label: "Operating Income",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.operatingIncome),
            },
            {
              key: "interestExpense",
              label: "Interest Expense",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.interestExpense),
            },
            {
              key: "interestIncome",
              label: "Interest & Investment Income",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.interestIncome),
            },
            {
              key: "netIncome",
              label: "Net Income",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.netIncome),
            },
            {
              key: "eps",
              label: "EPS",
              getValue: (item: IncomeStatementItem) => formatNumber(item.eps),
            },
            {
              key: "epsDiluted",
              label: "EPS Diluted",
              getValue: (item: IncomeStatementItem) =>
                formatNumber(item.epsDiluted),
            },
          ];

          return incomeMetrics.map((metric) => ({
            key: metric.key,
            metric: metric.label,
            ...fiscalYears.reduce((acc, year) => {
              const item = groupedData[year];
              acc[year] = item ? metric.getValue(item) : "-";
              return acc;
            }, {} as Record<string, string>),
            fiscalYears,
          }));
        }
        return [];
    }

    // For single object responses (Balance Sheet, Cash Flow, Ratios)
    return metrics.map((metric) => ({
      key: metric.key,
      metric: metric.label,
      value: metric.getValue(),
      isPercentage: metric.isPercentage,
      percentageValue: metric.percentageValue,
    }));
  }, [data, selectedReportType]);

  // Create columns
  const columns: ColumnsType<any> = useMemo(() => {
    const baseColumns: ColumnsType<any> = [
      {
        title: "Metric",
        dataIndex: "metric",
        key: "metric",
        fixed: "left",
        width: 244,
        render: (text: string) => (
          <div className={classes.metricCell}>{text}</div>
        ),
      },
    ];

    // For Income Statement with multiple years
    if (
      selectedReportType === "Income" &&
      data?.data &&
      Array.isArray(data.data) &&
      data.data.length > 0
    ) {
      const incomeData = data.data as IncomeStatementItem[];
      const fiscalYears = Array.from(
        new Set(incomeData.map((item) => item.fiscalYear || item.period))
      )
        .filter(Boolean)
        .sort((a, b) => {
          const aNum = parseInt(a as string) || 0;
          const bNum = parseInt(b as string) || 0;
          return bNum - aNum;
        })
        .slice(0, 6);

      fiscalYears.forEach((year) => {
        baseColumns.push({
          title: `FY ${year}`,
          dataIndex: year as string,
          key: year as string,
          width: 180,
          render: (value: string) => (
            <TextTableValue text={value} color={Color.text.tertiary[600]} />
          ),
        });
      });
    } else {
      // For single period data (Balance Sheet, Cash Flow, Ratios)
      baseColumns.push({
        title: "Value",
        dataIndex: "value",
        key: "value",
        width: 180,
        render: (value: string, record: any) => {
          if (record.isPercentage && record.percentageValue !== null) {
            const color =
              record.percentageValue !== null && record.percentageValue >= 0
                ? classes.positiveChange
                : classes.negativeChange;
            return (
              <TextTableValue
                text={value}
                color={color === classes.positiveChange ? "#079455" : "#EF4444"}
              />
            );
          }
          return (
            <TextTableValue text={value} color={Color.text.tertiary[600]} />
          );
        },
      });
    }

    return baseColumns;
  }, [
    data,
    selectedReportType,
    classes.metricCell,
    classes.positiveChange,
    classes.negativeChange,
  ]);

  if (error) {
    return (
      <div>
        Error loading {selectedReportType.toLowerCase()}: {error.message}
      </div>
    );
  }

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
  };

  const handleReportTypeChange = (type: string) => {
    setSelectedReportType(type as ReportType);
  };

  const getReportTitle = () => {
    switch (selectedReportType) {
      case "Balance Sheet":
        return `${companyName || symbol} Balance Sheet`;
      case "Cash Flow":
        return `${companyName || symbol} Cash Flow Statement`;
      case "Ratios":
        return `${companyName || symbol} Ratios`;
      default:
        return `${companyName || symbol} Income Statement`;
    }
  };

  return (
    <Table
      title={() => (
        <FinancialsTableTitle
          companyName={getReportTitle()}
          onPeriodChange={handlePeriodChange}
          onReportTypeChange={handleReportTypeChange}
        />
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
