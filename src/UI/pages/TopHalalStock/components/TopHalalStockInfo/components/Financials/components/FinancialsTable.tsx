import React, { useMemo } from "react";
import { useQueryState } from "nuqs";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import {
  useIncomeStatement,
  useBalanceSheet,
  useCashFlowStatement,
  useRatios,
} from "../../../../../../../../api/services/financial-integration.hooks";
import { FinancialsTableTitle } from "./FinancialsTableTitle";
import { getFinancialsTableColumns } from "./tableColumns";
import { useFinancialsTableData } from "./useFinancialsTableData";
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

export const FinancialsTable: React.FC<FinancialsTableProps> = ({
  symbol,
  companyName,
}) => {
  const classes = useStyles();

  // Map URL values to ReportType
  const reportTypeMap: Record<string, ReportType> = {
    income: "Income",
    "balance-sheet": "Balance Sheet",
    "cash-flow": "Cash Flow",
    ratios: "Ratios",
  };

  // Map ReportType to URL values
  const reportTypeToUrlMap: Record<ReportType, string> = {
    Income: "income",
    "Balance Sheet": "balance-sheet",
    "Cash Flow": "cash-flow",
    Ratios: "ratios",
  };

  // Map URL values to Period
  const periodMap: Record<string, string> = {
    annual: "Annual",
    quarterly: "Quarterly",
    ttm: "TTM",
  };

  // Map Period to URL values
  const periodToUrlMap: Record<string, string> = {
    Annual: "annual",
    Quarterly: "quarterly",
    TTM: "ttm",
  };

  const [reportTypeUrl, setReportTypeUrl] = useQueryState("reportType", {
    defaultValue: "income",
    parse: (value) => {
      const validTypes = Object.keys(reportTypeMap);
      return validTypes.includes(value) ? value : "income";
    },
    serialize: (value) => value,
  });

  const [periodUrl, setPeriodUrl] = useQueryState("period", {
    defaultValue: "annual",
    parse: (value) => {
      const validPeriods = Object.keys(periodMap);
      return validPeriods.includes(value) ? value : "annual";
    },
    serialize: (value) => value,
  });

  const selectedReportType = reportTypeMap[reportTypeUrl] || "Income";
  const selectedPeriod = periodMap[periodUrl] || "Annual";

  // Map UI period names to API period values
  const getApiPeriod = (uiPeriod: string): string => {
    const uiToApiPeriodMap: Record<string, string> = {
      Annual: "annual",
      Quarterly: "quarterly",
      TTM: "ttm",
    };
    return uiToApiPeriodMap[uiPeriod] || "annual";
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

  // Transform data into table format using custom hook
  const tableData = useFinancialsTableData({
    data,
    selectedReportType,
  });

  // Create columns
  const columns = useMemo(() => {
    return getFinancialsTableColumns({
      data,
      selectedReportType,
      metricCellClassName: classes.metricCell,
    });
  }, [data, selectedReportType, classes.metricCell]);

  if (error) {
    return (
      <div>
        Error loading {selectedReportType.toLowerCase()}: {error.message}
      </div>
    );
  }

  const handlePeriodChange = (period: string) => {
    const urlValue = periodToUrlMap[period];
    if (urlValue) {
      setPeriodUrl(urlValue);
    }
  };

  const handleReportTypeChange = (type: string) => {
    const reportType = type as ReportType;
    const urlValue = reportTypeToUrlMap[reportType];
    if (urlValue) {
      setReportTypeUrl(urlValue);
    }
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
          activeReportType={selectedReportType}
          activePeriod={selectedPeriod}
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
