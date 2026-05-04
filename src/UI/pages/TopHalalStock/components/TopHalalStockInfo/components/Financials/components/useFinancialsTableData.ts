import { useMemo } from "react";
import type {
  BalanceSheetItem,
  CashFlowStatementItem,
  GetBalanceSheetResponse,
  GetCashFlowStatementResponse,
  GetIncomeStatementResponse,
  GetRatiosResponse,
  IncomeStatementItem,
  RatiosItem,
} from "../../../../../../../../api/services/financial-integration.type";
import i18n from "../../../../../../../../i18n/i18n";
import { formatNumberWithSuffix } from "../../Ownership/utils";

type ReportType = "Income" | "Balance Sheet" | "Cash Flow" | "Ratios";

type FinancialData =
  | GetIncomeStatementResponse
  | GetBalanceSheetResponse
  | GetCashFlowStatementResponse
  | GetRatiosResponse;

const tl = (key: string) => i18n.t(`pages.topHalal.info.financials.labels.${key}`);

// Helper function to format numbers in millions (for most metrics)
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
  const formatted = `${value > 0 ? "+" : ""}${value?.toFixed(2)}%`;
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

// Helper function to get date from item (supports both date and acceptedDate fields)
const getItemDate = (item: any): number => {
  // Try acceptedDate first (for Cash Flow Statement), then date, then filingDate
  const dateStr = item.acceptedDate || item.date || item.filingDate;
  if (!dateStr) return 0;
  try {
    return new Date(dateStr).getTime();
  } catch {
    return 0;
  }
};

// Helper function to group data by fiscal year or quarter
const groupByFiscalYear = <
  T extends { fiscalYear?: string; period?: string; date?: string }
>(
  items: T[],
  isQuarterly?: boolean,
  reportType?: string
): Record<string, T> => {
  return items.reduce((acc, item) => {
    let key: string;
    if (isQuarterly && item.period) {
      // For quarterly, use "year period" as key (e.g., "2025 Q3")
      // For Ratios, extract year from date since fiscalYear may not be present
      if (reportType === "Ratios" && item.date && !item.fiscalYear) {
        try {
          const year = new Date(item.date).getFullYear();
          key = `${year} ${item.period}`;
        } catch {
          key = item.period;
        }
      } else if (item.fiscalYear) {
        key = `${item.fiscalYear} ${item.period}`;
      } else {
        key = item.period;
      }
    } else {
      // For annual, use fiscalYear or extract from date for Ratios
      if (item.fiscalYear) {
        key = item.fiscalYear;
      } else if (reportType === "Ratios" && item.date) {
        // Extract year from date for Ratios
        try {
          const year = new Date(item.date).getFullYear();
          key = year.toString();
        } catch {
          key =
            item.period ||
            i18n.t("pages.topHalal.info.financials.unknownPeriod");
        }
      } else {
        key = item.period || i18n.t("pages.topHalal.info.financials.unknownPeriod");
      }
    }

    // For quarterly, we want all quarters, so don't skip duplicates
    // For annual, keep only the latest item per fiscal year
    if (!isQuarterly && acc[key]) {
      // For annual, compare dates and keep the latest
      const existingDate = getItemDate(acc[key]);
      const newDate = getItemDate(item);
      if (newDate > existingDate) {
        acc[key] = item;
      }
    } else {
      acc[key] = item;
    }
    return acc;
  }, {} as Record<string, T>);
};

// Helper function to get sorted fiscal years or quarters
const getSortedFiscalYears = (
  groupedData: Record<string, unknown>,
  isQuarterly?: boolean
): string[] => {
  const keys = Object.keys(groupedData).filter(Boolean);

  if (isQuarterly) {
    // Sort quarters: by year first, then by quarter (Q4, Q3, Q2, Q1)
    return keys.sort((a, b) => {
      const [aYear, aQ] = a.split(" ");
      const [bYear, bQ] = b.split(" ");
      const aYearNum = parseInt(aYear) || 0;
      const bYearNum = parseInt(bYear) || 0;
      if (aYearNum !== bYearNum) return bYearNum - aYearNum;
      const qOrder: Record<string, number> = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
      return (qOrder[bQ] || 0) - (qOrder[aQ] || 0);
    });
  } else {
    // Sort annual years
    return keys
      .sort((a, b) => {
        if (a === "TTM") return -1;
        if (b === "TTM") return 1;
        const aNum = parseInt(a) || 0;
        const bNum = parseInt(b) || 0;
        return bNum - aNum;
      })
      .slice(0, 6);
  }
};

interface UseFinancialsTableDataParams {
  data: FinancialData | undefined;
  selectedReportType: ReportType;
  selectedPeriod?: string;
}

export const useFinancialsTableData = ({
  data,
  selectedReportType,
  selectedPeriod,
}: UseFinancialsTableDataParams) => {
  const tableData = useMemo(() => {
    if (!data?.data || !Array.isArray(data.data) || data.data.length === 0) {
      return [];
    }

    const isQuarterly = selectedPeriod === "Quarterly";

    switch (selectedReportType) {
      case "Balance Sheet": {
        const balanceSheetData = data.data as unknown as BalanceSheetItem[];
        const groupedData = groupByFiscalYear(
          balanceSheetData,
          isQuarterly,
          "Balance Sheet"
        );
        const fiscalYears = getSortedFiscalYears(groupedData, isQuarterly);

        const metrics = [
          {
            key: "fiscalYear",
            label: tl("fiscalYear"),
            getValue: (item: BalanceSheetItem) => item.fiscalYear || "-",
          },
          {
            key: "periodEnding",
            label: tl("periodEnding"),
            getValue: (item: BalanceSheetItem) => formatDate(item.acceptedDate),
          },
          {
            key: "cashAndCashEquivalents",
            label: tl("cashAndEquivalents"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.cashAndCashEquivalents),
          },
          {
            key: "shortTermInvestments",
            label: tl("shortTermInvestment"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.shortTermInvestments),
          },
          {
            key: "cashAndShortTermInvestments",
            label: tl("cashAndShortTermInvestment"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.cashAndShortTermInvestments),
          },
          {
            key: "cashGrows",
            label: tl("cashGrows"),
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
            label: tl("accountsReceivable"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.accountsReceivables),
          },
          {
            key: "otherReceivables",
            label: tl("otherReceivable"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.otherReceivables),
          },
          {
            key: "netReceivables",
            label: tl("receivable"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.netReceivables),
          },
          {
            key: "inventory",
            label: tl("inventory"),
            getValue: (item: BalanceSheetItem) => formatNumber(item.inventory),
          },
          {
            key: "prepaids",
            label: tl("prepaidExpenses"),
            getValue: (item: BalanceSheetItem) => formatNumber(item.prepaids),
          },
          {
            key: "otherCurrentAssets",
            label: tl("otherCurrentAssets"),
            getValue: (item: BalanceSheetItem) =>
              formatNumber(item.otherCurrentAssets),
          },
          {
            key: "totalCurrentAssets",
            label: tl("totalCurrentAssets"),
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
        const groupedData = groupByFiscalYear(
          cashFlowData,
          isQuarterly,
          "Cash Flow"
        );
        const fiscalYears = getSortedFiscalYears(groupedData, isQuarterly);

        const metrics = [
          {
            key: "fiscalYear",
            label: tl("fiscalYear"),
            getValue: (item: CashFlowStatementItem) => item.fiscalYear || "-",
          },
          {
            key: "periodEnding",
            label: tl("periodEnding"),
            getValue: (item: CashFlowStatementItem) =>
              formatDate(item.acceptedDate),
          },
          {
            key: "netIncome",
            label: tl("netIncome"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.netIncome),
          },
          {
            key: "depreciationAndAmortization",
            label: tl("depreciationAndAmortization"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.depreciationAndAmortization),
          },
          {
            key: "assetWritedown",
            label: tl("assetWritedownRestructuringCosts"),
            getValue: () => "-",
          },
          {
            key: "stockBasedCompensation",
            label: tl("stockBasedCompensation"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.stockBasedCompensation),
          },
          {
            key: "otherNonCashItems",
            label: tl("otherOperatingActivities"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.otherNonCashItems),
          },
          {
            key: "changeInAccountsReceivable",
            label: tl("changeInAccountsReceivable"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.changeInAccountsReceivable),
          },
          {
            key: "changeInInventory",
            label: tl("changeInInventory"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.changeInInventory),
          },
          {
            key: "changeInAccountsPayable",
            label: tl("changeInAccountsPayable"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.changeInAccountsPayable),
          },
          {
            key: "changeInUnearnedRevenue",
            label: tl("changeInUnearnedRevenue"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.changeInUnearnedRevenue),
          },
          {
            key: "changeInOtherNetOperatingAssets",
            label: tl("changeInOtherNetOperatingAssets"),
            getValue: (item: CashFlowStatementItem) =>
              formatNumber(item.changeInOtherNetOperatingAssets),
          },
          {
            key: "operatingCashFlow",
            label: tl("operatingCashFlow"),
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
        const groupedData = groupByFiscalYear(
          ratiosData,
          isQuarterly,
          "Ratios"
        );
        const fiscalYears = getSortedFiscalYears(groupedData, isQuarterly);

        const metrics = [
          {
            key: "fiscalYear",
            label: tl("fiscalYear"),
            getValue: (item: RatiosItem) => {
              // For Ratios, extract year from date if fiscalYear is not available
              if (item.fiscalYear) return item.fiscalYear;
              if (item.date) {
                try {
                  const year = new Date(item.date).getFullYear();
                  // If quarterly, add period to year
                  if (isQuarterly && item.period) {
                    return `${year} ${item.period}`;
                  }
                  return year.toString();
                } catch {
                  return "-";
                }
              }
              return "-";
            },
          },
          {
            key: "periodEnding",
            label: tl("periodEnding"),
            getValue: (item: RatiosItem) => formatDate(item.date),
          },
          {
            key: "marketCap",
            label: tl("marketCapitalization"),
            getValue: (item: RatiosItem) =>
              item.marketCap !== undefined && item.marketCap !== null
                ? formatNumber(item.marketCap)
                : "-",
          },
          {
            key: "marketCapGrowth",
            label: tl("marketCapGrowth"),
            getValue: (item: RatiosItem) =>
              item.marketCap !== undefined && item.marketCap !== null
                ? formatNumber(item.marketCapGrowth)
                : "-",
          },
          {
            key: "enterpriseValueMultiple",
            label: tl("enterpriseValue"),
            getValue: (item: RatiosItem) =>
              formatNumber(item.enterpriseValueMultiple * 1_000_000),
          },
          {
            key: "previousClose",
            label: tl("lastClosePrice"),
            getValue: (item: RatiosItem) =>
              item.previousClose !== undefined && item.previousClose !== null
                ? formatNumber(item.previousClose)
                : "-",
          },
          {
            key: "priceToEarningsRatio",
            label: tl("peRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToEarningsRatio !== undefined &&
              item.priceToEarningsRatio !== null
                ? item.priceToEarningsRatio?.toFixed(2)
                : "-",
          },
          {
            key: "forwardPriceToEarningsGrowthRatio",
            label: tl("forwardPe"),
            getValue: (item: RatiosItem) =>
              item.forwardPriceToEarningsGrowthRatio !== undefined &&
              item.forwardPriceToEarningsGrowthRatio !== null
                ? item.forwardPriceToEarningsGrowthRatio?.toFixed(2)
                : "-",
          },
          {
            key: "priceToSalesRatio",
            label: tl("psRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToSalesRatio !== undefined &&
              item.priceToSalesRatio !== null
                ? item.priceToSalesRatio?.toFixed(2)
                : "-",
          },
          {
            key: "priceToBookRatio",
            label: tl("pbRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToBookRatio !== undefined &&
              item.priceToBookRatio !== null
                ? item.priceToBookRatio?.toFixed(2)
                : "-",
          },
          {
            key: "priceToBookValueRatio",
            label: tl("ptbvRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToBookValueRatio !== undefined &&
              item.priceToBookValueRatio !== null
                ? item.priceToBookValueRatio?.toFixed(2)
                : "-",
          },
          {
            key: "priceToFreeCashFlowRatio",
            label: tl("pfcfRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToFreeCashFlowRatio !== undefined &&
              item.priceToFreeCashFlowRatio !== null
                ? item.priceToFreeCashFlowRatio?.toFixed(2)
                : "-",
          },
          {
            key: "priceToOperatingCashFlowRatio",
            label: tl("pocfRatio"),
            getValue: (item: RatiosItem) =>
              item.priceToOperatingCashFlowRatio !== undefined &&
              item.priceToOperatingCashFlowRatio !== null
                ? item.priceToOperatingCashFlowRatio?.toFixed(2)
                : "-",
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
        const groupedData = groupByFiscalYear(
          incomeData,
          isQuarterly,
          "Income"
        );
        const fiscalYears = getSortedFiscalYears(groupedData, isQuarterly);

        const metrics = [
          {
            key: "fiscalYear",
            label: tl("fiscalYear"),
            getValue: (item: IncomeStatementItem) => item.fiscalYear || "-",
          },
          {
            key: "date",
            label: tl("periodEnding"),
            getValue: (item: IncomeStatementItem) => formatDate(item.date),
          },
          {
            key: "revenue",
            label: tl("revenue"),
            getValue: (item: IncomeStatementItem) => formatNumber(item.revenue),
          },
          {
            key: "revenueGrowth",
            label: tl("revenueGrowthYoy"),
            getValue: (item: IncomeStatementItem) =>
              item.growthRevenue?.toFixed(2),
          },
          {
            key: "costOfRevenue",
            label: tl("costOfRevenue"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.costOfRevenue),
          },
          {
            key: "grossProfit",
            label: tl("grossProfit"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.grossProfit),
          },
          {
            key: "sellingGeneralAndAdministrativeExpenses",
            label: tl("sellingGeneralAdmin"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.sellingGeneralAndAdministrativeExpenses),
          },
          {
            key: "researchAndDevelopmentExpenses",
            label: tl("researchDevelopment"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.researchAndDevelopmentExpenses),
          },
          {
            key: "otherExpenses",
            label: tl("otherOperatingExpenses"),
            getValue: (item: IncomeStatementItem) =>
              formatNumberWithSuffix(item?.otherExpenses),
          },
          {
            key: "operatingExpenses",
            label: tl("operatingExpenses"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.operatingExpenses),
          },
          {
            key: "operatingIncome",
            label: tl("operatingIncome"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.operatingIncome),
          },
          {
            key: "interestExpense",
            label: tl("interestExpense"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.interestExpense),
          },
          {
            key: "interestIncome",
            label: tl("interestInvestmentIncome"),
            getValue: (item: IncomeStatementItem) =>
              formatNumber(item.interestIncome),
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
  }, [data, selectedReportType, selectedPeriod]);

  return tableData;
};
