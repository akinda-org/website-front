import type { ColumnsType } from "antd/es/table";
import { TextTableValue } from "../../../../../../../components/TableValues/TextTableValue/TextTableValue";
import i18n from "../../../../../../../../i18n/i18n";
import type {
  IncomeStatementItem,
  BalanceSheetItem,
  CashFlowStatementItem,
  RatiosItem,
} from "../../../../../../../../api/services/financial-integration.type";
type ReportType = "Income" | "Balance Sheet" | "Cash Flow" | "Ratios";

interface GetColumnsParams {
  data:
    | {
        data?: unknown;
      }
    | null
    | undefined;
  selectedReportType: ReportType;
  selectedPeriod?: string;
  metricCellClassName: string;
}

// Helper function to extract fiscal years or quarters from data
const extractFiscalYears = (
  data: unknown,
  reportType: ReportType,
  selectedPeriod?: string
): string[] => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return [];
  }

  let periods: string[] = [];
  const isQuarterly = selectedPeriod === "Quarterly";

  if (reportType === "Income") {
    const incomeData = data as IncomeStatementItem[];
    if (isQuarterly) {
      // For quarterly, use fiscalYear + period combination
      periods = Array.from(
        new Set(
          incomeData
            .filter((item) => item.period && item.fiscalYear)
            .map((item) => `${item.fiscalYear} ${item.period}`)
        )
      )
        .filter(Boolean)
        .sort((a, b) => {
          // Sort by year first, then by quarter (Q4, Q3, Q2, Q1)
          const [aYear, aQ] = a.split(" ");
          const [bYear, bQ] = b.split(" ");
          const aYearNum = parseInt(aYear) || 0;
          const bYearNum = parseInt(bYear) || 0;
          if (aYearNum !== bYearNum) return bYearNum - aYearNum;
          const qOrder: Record<string, number> = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
          return (qOrder[bQ] || 0) - (qOrder[aQ] || 0);
        });
    } else {
      periods = Array.from(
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
    }
  } else if (reportType === "Balance Sheet") {
    const balanceSheetData = data as unknown as BalanceSheetItem[];
    if (isQuarterly) {
      periods = Array.from(
        new Set(
          balanceSheetData
            .filter((item) => item.period && item.fiscalYear)
            .map((item) => `${item.fiscalYear} ${item.period}`)
        )
      )
        .filter(Boolean)
        .sort((a, b) => {
          const [aYear, aQ] = a.split(" ");
          const [bYear, bQ] = b.split(" ");
          const aYearNum = parseInt(aYear) || 0;
          const bYearNum = parseInt(bYear) || 0;
          if (aYearNum !== bYearNum) return bYearNum - aYearNum;
          const qOrder: Record<string, number> = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
          return (qOrder[bQ] || 0) - (qOrder[aQ] || 0);
        });
    } else {
      periods = Array.from(
        new Set(balanceSheetData.map((item) => item.fiscalYear || item.period))
      )
        .filter(Boolean)
        .sort((a, b) => {
          const aNum = parseInt(a as string) || 0;
          const bNum = parseInt(b as string) || 0;
          return bNum - aNum;
        })
        .slice(0, 6);
    }
  } else if (reportType === "Cash Flow") {
    const cashFlowData = data as unknown as CashFlowStatementItem[];
    if (isQuarterly) {
      periods = Array.from(
        new Set(
          cashFlowData
            .filter((item) => item.period && item.fiscalYear)
            .map((item) => `${item.fiscalYear} ${item.period}`)
        )
      )
        .filter(Boolean)
        .sort((a, b) => {
          const [aYear, aQ] = a.split(" ");
          const [bYear, bQ] = b.split(" ");
          const aYearNum = parseInt(aYear) || 0;
          const bYearNum = parseInt(bYear) || 0;
          if (aYearNum !== bYearNum) return bYearNum - aYearNum;
          const qOrder: Record<string, number> = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
          return (qOrder[bQ] || 0) - (qOrder[aQ] || 0);
        });
    } else {
      periods = Array.from(
        new Set(cashFlowData.map((item) => item.fiscalYear || item.period))
      )
        .filter(Boolean)
        .sort((a, b) => {
          const aNum = parseInt(a as string) || 0;
          const bNum = parseInt(b as string) || 0;
          return bNum - aNum;
        })
        .slice(0, 6);
    }
  } else if (reportType === "Ratios") {
    const ratiosData = data as unknown as RatiosItem[];
    if (isQuarterly) {
      periods = Array.from(
        new Set(
          ratiosData
            .filter((item) => item.period)
            .map((item) => {
              // For Ratios quarterly, extract year from date if fiscalYear is not available
              if (item.fiscalYear) {
                return `${item.fiscalYear} ${item.period}`;
              }
              if (item.date) {
                try {
                  const year = new Date(item.date).getFullYear();
                  return `${year} ${item.period}`;
                } catch {
                  return null;
                }
              }
              return null;
            })
            .filter((item): item is string => item !== null)
        )
      )
        .filter(Boolean)
        .sort((a, b) => {
          const [aYear, aQ] = a.split(" ");
          const [bYear, bQ] = b.split(" ");
          const aYearNum = parseInt(aYear) || 0;
          const bYearNum = parseInt(bYear) || 0;
          if (aYearNum !== bYearNum) return bYearNum - aYearNum;
          const qOrder: Record<string, number> = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
          return (qOrder[bQ] || 0) - (qOrder[aQ] || 0);
        });
    } else {
      // Extract year from date field for Ratios when fiscalYear is not available
      periods = Array.from(
        new Set(
          ratiosData.map((item) => {
            // Try fiscalYear first, then extract year from date
            if (item.fiscalYear) {
              return item.fiscalYear;
            }
            if (item.date) {
              try {
                const year = new Date(item.date).getFullYear();
                return year.toString();
              } catch {
                return item.period || "Unknown";
              }
            }
            return item.period || "Unknown";
          })
        )
    )
      .filter(Boolean)
        .filter((p) => p !== "Unknown" && p !== "FY")
      .sort((a, b) => {
        const aNum = parseInt(a as string) || 0;
        const bNum = parseInt(b as string) || 0;
        return bNum - aNum;
      })
      .slice(0, 6);
    }
  }

  return periods;
};

// Render function for table cells
const renderTableCell = (value: string, record: any) => {
  // Check if this is a percentage field (cashGrows)
  if (record.key === "cashGrows" && value !== "-") {
    const numValue = parseFloat(value.replace(/[+%]/g, ""));
    if (!isNaN(numValue)) {
      const color = numValue >= 0 ? "#079455" : "#EF4444";
      return <TextTableValue text={value} color={color} />;
    }
  }
  return <TextTableValue text={value} color="var(--app-text-heading)" />;
};

// Create table columns
export const getFinancialsTableColumns = ({
  data,
  selectedReportType,
  selectedPeriod,
  metricCellClassName,
}: GetColumnsParams): ColumnsType<any> => {
  const baseColumns: ColumnsType<any> = [
    {
      title: i18n.t("pages.topHalal.info.financials.metric"),
      dataIndex: "metric",
      key: "metric",
      fixed: "left",
      width: 244,
      render: (text: string) => (
        <div className={metricCellClassName}>{text}</div>
      ),
    },
  ];

  if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
    const periods = extractFiscalYears(
      data.data,
      selectedReportType,
      selectedPeriod
    );

    periods.forEach((period) => {
      const isQuarterly = selectedPeriod === "Quarterly";
      const title = isQuarterly
        ? period
        : i18n.t("pages.topHalal.info.financials.fyPeriod", { period });
      baseColumns.push({
        title,
        dataIndex: period as string,
        key: period as string,
        width: 180,
        render: renderTableCell,
      });
    });
  }

  return baseColumns;
};
