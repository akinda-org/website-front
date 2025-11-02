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

  // Transform data into table format
  const tableData = useMemo(() => {
    if (!data?.data || !Array.isArray(data.data) || data.data.length === 0) {
      return [];
    }

    // Helper function to group data by fiscal year
    const groupByFiscalYear = <
      T extends { fiscalYear?: string; period?: string }
    >(
      items: T[]
    ): Record<string, T> => {
      return items.reduce((acc, item) => {
        const fiscalYear = item.fiscalYear || item.period || "Unknown";
        if (!acc[fiscalYear]) {
          acc[fiscalYear] = item;
        }
        return acc;
      }, {} as Record<string, T>);
    };

    // Helper function to get sorted fiscal years
    const getSortedFiscalYears = (
      groupedData: Record<string, unknown>
    ): string[] => {
      return Object.keys(groupedData)
        .filter(Boolean)
        .sort((a, b) => {
          if (a === "TTM") return -1;
          if (b === "TTM") return 1;
          const aNum = parseInt(a) || 0;
          const bNum = parseInt(b) || 0;
          return bNum - aNum;
        })
        .slice(0, 6);
    };

    switch (selectedReportType) {
      case "Balance Sheet": {
        const balanceSheetData = data.data as unknown as BalanceSheetItem[];
        const groupedData = groupByFiscalYear(balanceSheetData);
        const fiscalYears = getSortedFiscalYears(groupedData);

        const metrics = [
          {
            key: "fiscalYear",
            label: "Fiscal year",
            getValue: (item: BalanceSheetItem) => item.fiscalYear || "-",
          },
          {
            key: "periodEnding",
            label: "Period ending",
            getValue: (item: BalanceSheetItem) => formatDate(item.acceptedDate),
          },
          {
            key: "cashAndCashEquivalents",
            label: "Cash & equivalents",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.cashAndCashEquivalents),
          },
          {
            key: "shortTermInvestments",
            label: "Short - Term investment",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.shortTermInvestments),
          },
          {
            key: "cashAndShortTermInvestments",
            label: "Cash - short term investment",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.cashAndShortTermInvestments),
          },
          {
            key: "cashGrows",
            label: "Cash grows",
            getValue: (
              item: BalanceSheetItem,
              previousItem?: BalanceSheetItem
            ) => {
              const cashGrowth = previousItem
                ? calculatePercentageChange(
                    item.cashAndCashEquivalents,
                    previousItem.cashAndCashEquivalents
                  )
                : null;
              return formatPercentage(cashGrowth);
            },
          },
          {
            key: "accountsReceivables",
            label: "Accounts receivable",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.accountsReceivables),
          },
          {
            key: "otherReceivables",
            label: "Other receivable",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.otherReceivables),
          },
          {
            key: "netReceivables",
            label: "Receivable",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.netReceivables),
          },
          {
            key: "inventory",
            label: "Inventory",
            getValue: (item: BalanceSheetItem) => formatNumber(item.inventory),
          },
          {
            key: "prepaids",
            label: "Prepaid expenses",
            getValue: (item: BalanceSheetItem) => formatNumber(item.prepaids),
          },
          {
            key: "restrictedCash",
            label: "Restricted cash",
            getValue: () => "-",
          },
          {
            key: "totalCurrentAssets",
            label: "Total current assets",
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.totalCurrentAssets),
          },
        ];

        return metrics.map((metric) => ({
          key: metric.key,
          metric: metric.label,
          ...fiscalYears.reduce((acc, year, index) => {
            const item = groupedData[year];
            const previousYear =
              index < fiscalYears.length - 1
                ? groupedData[fiscalYears[index + 1]]
                : undefined;
            const value =
              metric.key === "cashGrows"
                ? metric.getValue(item, previousYear)
                : metric.getValue(item);
            acc[year] = value;
            return acc;
          }, {} as Record<string, string>),
        }));
      }

      case "Cash Flow": {
        const cashFlowData = data.data as unknown as CashFlowStatementItem[];
        const groupedData = groupByFiscalYear(cashFlowData);
        const fiscalYears = getSortedFiscalYears(groupedData);

        const metrics = [
          {
            key: "fiscalYear",
            label: "Fiscal Year",
            getValue: (item: CashFlowStatementItem) => item.fiscalYear || "-",
          },
          {
            key: "periodEnding",
            label: "Period Ending",
            getValue: (item: CashFlowStatementItem) =>
              formatDate(item.acceptedDate),
          },
          {
            key: "netIncome",
            label: "Net income",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.netIncome),
          },
          {
            key: "depreciationAndAmortization",
            label: "Depreciation & Amortization",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.depreciationAndAmortization),
          },
          {
            key: "assetWritedown",
            label: "Asset Writedown & Restructuring Costs",
            getValue: () => "-",
          },
          {
            key: "stockBasedCompensation",
            label: "Stock-Based Compensation",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.stockBasedCompensation),
          },
          {
            key: "otherNonCashItems",
            label: "Other Operating Activities",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.otherNonCashItems),
          },
          {
            key: "accountsReceivables",
            label: "Change in Accounts Receivable",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.accountsReceivables),
          },
          {
            key: "inventory",
            label: "Change inventory",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.inventory),
          },
          {
            key: "accountsPayables",
            label: "Change in Accounts Payable",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.accountsPayables),
          },
          {
            key: "changeInUnearnedRevenue",
            label: "Change in Unearned Revenue",
            getValue: () => "-",
          },
          {
            key: "otherNetOperatingAssets",
            label: "Change in Other Net Operating Assets",
            getValue: () => "-",
          },
          {
            key: "operatingCashFlow",
            label: "Operating Cash Flow",
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.operatingCashFlow),
          },
        ];

        return metrics.map((metric) => ({
          key: metric.key,
          metric: metric.label,
          ...fiscalYears.reduce((acc, year) => {
            const item = groupedData[year];
            acc[year] = metric.getValue(item);
            return acc;
          }, {} as Record<string, string>),
        }));
      }

      case "Ratios": {
        const ratiosData = data.data as unknown as RatiosItem[];
        const groupedData = groupByFiscalYear(ratiosData);
        const fiscalYears = getSortedFiscalYears(groupedData);

        const metrics = [
          {
            key: "fiscalYear",
            label: "Fiscal Year",
            getValue: (item: RatiosItem) => item.fiscalYear || "-",
          },
          {
            key: "periodEnding",
            label: "Period Ending",
            getValue: (item: RatiosItem) => formatDate(item.date),
          },
          {
            key: "marketCap",
            label: "Market Capitalization",
            getValue: () => "-",
          },
          {
            key: "marketCapGrowth",
            label: "Market Cap Growth",
            getValue: () => "-",
          },
          {
            key: "enterpriseValueMultiple",
            label: "Enterprise Value",
            getValue: (item: RatiosItem) =>
              formatNumber(item.enterpriseValueMultiple * 1_000_000),
          },
          {
            key: "lastClosePrice",
            label: "Last Close Price",
            getValue: () => "-",
          },
          {
            key: "priceToEarningsRatio",
            label: "PE Ratio",
            getValue: (item: RatiosItem) =>
              item.priceToEarningsRatio?.toFixed(2) || "-",
          },
          {
            key: "forwardPriceToEarningsGrowthRatio",
            label: "Forward PE",
            getValue: (item: RatiosItem) =>
              item.forwardPriceToEarningsGrowthRatio?.toFixed(2) || "-",
          },
          {
            key: "priceToSalesRatio",
            label: "PS Ratio",
            getValue: (item: RatiosItem) =>
              item.priceToSalesRatio?.toFixed(2) || "-",
          },
          {
            key: "priceToBookRatio",
            label: "PB Ratio",
            getValue: (item: RatiosItem) =>
              item.priceToBookRatio?.toFixed(2) || "-",
          },
          {
            key: "priceToTangibleBookRatio",
            label: "P/TBV Ratio",
            getValue: () => "-",
          },
          {
            key: "priceToFreeCashFlowRatio",
            label: "P/FCF Ratio",
            getValue: (item: RatiosItem) =>
              item.priceToFreeCashFlowRatio?.toFixed(2) || "-",
          },
          {
            key: "priceToOperatingCashFlowRatio",
            label: "P/OCF Ratio",
            getValue: (item: RatiosItem) =>
              item.priceToOperatingCashFlowRatio?.toFixed(2) || "-",
          },
        ];

        return metrics.map((metric) => ({
          key: metric.key,
          metric: metric.label,
          ...fiscalYears.reduce((acc, year) => {
            const item = groupedData[year];
            acc[year] = metric.getValue(item);
            return acc;
          }, {} as Record<string, string>),
        }));
      }

      case "Income":
      default: {
        const incomeData = data.data as IncomeStatementItem[];
        const groupedData = incomeData.reduce((acc, item) => {
          const fiscalYear = item.fiscalYear || item.period || "Unknown";
          if (!acc[fiscalYear]) {
            acc[fiscalYear] = item;
          } else {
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

        const fiscalYears = getSortedFiscalYears(groupedData);

        const metrics = [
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
            getValue: (item: IncomeStatementItem) => formatNumber(item.revenue),
          },
          {
            key: "revenueGrowth",
            label: "Revenue Growth (YoY)",
            getValue: () => "-",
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

        return metrics.map((metric) => ({
          key: metric.key,
          metric: metric.label,
          ...fiscalYears.reduce((acc, year) => {
            const item = groupedData[year];
            acc[year] = item ? metric.getValue(item) : "-";
            return acc;
          }, {} as Record<string, string>),
        }));
      }
    }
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

    if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
      let fiscalYears: string[] = [];

      if (selectedReportType === "Income") {
        const incomeData = data.data as IncomeStatementItem[];
        fiscalYears = Array.from(
          new Set(incomeData.map((item) => item.fiscalYear || item.period))
        )
          .filter(Boolean)
          .sort((a, b) => {
            if (a === "TTM") return -1;
            if (b === "TTM") return 1;
            const aNum = parseInt(a as string) || 0;
            const bNum = parseInt(b as string) || 0;
            return bNum - aNum;
          })
          .slice(0, 6);
      } else if (selectedReportType === "Balance Sheet") {
        const balanceSheetData = data.data as unknown as BalanceSheetItem[];
        fiscalYears = Array.from(
          new Set(
            balanceSheetData.map((item) => item.fiscalYear || item.period)
          )
        )
          .filter(Boolean)
          .sort((a, b) => {
            const aNum = parseInt(a as string) || 0;
            const bNum = parseInt(b as string) || 0;
            return bNum - aNum;
          })
          .slice(0, 6);
      } else if (selectedReportType === "Cash Flow") {
        const cashFlowData = data.data as unknown as CashFlowStatementItem[];
        fiscalYears = Array.from(
          new Set(cashFlowData.map((item) => item.fiscalYear || item.period))
        )
          .filter(Boolean)
          .sort((a, b) => {
            const aNum = parseInt(a as string) || 0;
            const bNum = parseInt(b as string) || 0;
            return bNum - aNum;
          })
          .slice(0, 6);
      } else if (selectedReportType === "Ratios") {
        const ratiosData = data.data as unknown as RatiosItem[];
        fiscalYears = Array.from(
          new Set(ratiosData.map((item) => item.fiscalYear || item.period))
        )
          .filter(Boolean)
          .sort((a, b) => {
            const aNum = parseInt(a as string) || 0;
            const bNum = parseInt(b as string) || 0;
            return bNum - aNum;
          })
          .slice(0, 6);
      }

      fiscalYears.forEach((year) => {
        baseColumns.push({
          title: `FY ${year}`,
          dataIndex: year as string,
          key: year as string,
          width: 180,
          render: (value: string, record: any) => {
            // Check if this is a percentage field (cashGrows)
            if (record.key === "cashGrows" && value !== "-") {
              const numValue = parseFloat(value.replace(/[+%]/g, ""));
              if (!isNaN(numValue)) {
                const color = numValue >= 0 ? "#079455" : "#EF4444";
                return <TextTableValue text={value} color={color} />;
              }
            }
            return (
              <TextTableValue text={value} color={Color.text.tertiary[600]} />
            );
          },
        });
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
