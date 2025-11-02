import type { ColumnsType } from "antd/es/table";
import { TextTableValue } from "../../../../../../../components/TableValues/TextTableValue/TextTableValue";
import type {
  IncomeStatementItem,
  BalanceSheetItem,
  CashFlowStatementItem,
  RatiosItem,
} from "../../../../../../../../api/services/financial-integration.type";
import { Color } from "../../../../../../../../assets/colors";

type ReportType = "Income" | "Balance Sheet" | "Cash Flow" | "Ratios";

interface GetColumnsParams {
  data:
    | {
        data?: unknown;
      }
    | null
    | undefined;
  selectedReportType: ReportType;
  metricCellClassName: string;
}

// Helper function to extract fiscal years from data
const extractFiscalYears = (
  data: unknown,
  reportType: ReportType
): string[] => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return [];
  }

  let fiscalYears: string[] = [];

  if (reportType === "Income") {
    const incomeData = data as IncomeStatementItem[];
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
  } else if (reportType === "Balance Sheet") {
    const balanceSheetData = data as unknown as BalanceSheetItem[];
    fiscalYears = Array.from(
      new Set(balanceSheetData.map((item) => item.fiscalYear || item.period))
    )
      .filter(Boolean)
      .sort((a, b) => {
        const aNum = parseInt(a as string) || 0;
        const bNum = parseInt(b as string) || 0;
        return bNum - aNum;
      })
      .slice(0, 6);
  } else if (reportType === "Cash Flow") {
    const cashFlowData = data as unknown as CashFlowStatementItem[];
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
  } else if (reportType === "Ratios") {
    const ratiosData = data as unknown as RatiosItem[];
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

  return fiscalYears;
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
  return <TextTableValue text={value} color={Color.text.tertiary[600]} />;
};

// Create table columns
export const getFinancialsTableColumns = ({
  data,
  selectedReportType,
  metricCellClassName,
}: GetColumnsParams): ColumnsType<any> => {
  const baseColumns: ColumnsType<any> = [
    {
      title: "Metric",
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
    const fiscalYears = extractFiscalYears(data.data, selectedReportType);

    fiscalYears.forEach((year) => {
      baseColumns.push({
        title: `FY ${year}`,
        dataIndex: year as string,
        key: year as string,
        width: 180,
        render: renderTableCell,
      });
    });
  }

  return baseColumns;
};
