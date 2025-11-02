import React, { useMemo } from "react";
import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { useIncomeStatement } from "../../../../../../../../api/services/financial-integration.hooks";
import type { IncomeStatementItem } from "../../../../../../../../api/services/financial-integration.type";
import { FinancialsTableTitle } from "./FinancialsTableTitle";
import { TextTableValue } from "../../../../../../../components/TableValues/TextTableValue/TextTableValue";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";

interface FinancialsTableProps {
  symbol: string;
  period?: string;
  companyName?: string;
}

const useStyles = createUseStyles({
  metricCell: {
    backgroundColor: "#FAFAFA",
    fontWeight: "500",
    color: Color.text.secondary[700],
  },
  valueCell: {
    color: Color.text.tertiary[600],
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

export const FinancialsTable: React.FC<FinancialsTableProps> = ({
  symbol,
  period = "annual",
  companyName,
}) => {
  const classes = useStyles();
  const [selectedPeriod, setSelectedPeriod] = React.useState(period);

  // Map UI period names to API period values
  const getApiPeriod = (uiPeriod: string): string => {
    const periodMap: Record<string, string> = {
      Annual: "annual",
      Quarterly: "quarterly",
      TTM: "ttm",
    };
    return periodMap[uiPeriod] || "annual";
  };

  const { data, isLoading, error } = useIncomeStatement({
    symbol,
    period: getApiPeriod(selectedPeriod),
  });

  // Transform data into table format
  const tableData = useMemo(() => {
    if (!data?.data || data.data.length === 0) return [];

    // Group by fiscal year for columns, keeping the most recent entry for each year
    const groupedData = data.data.reduce((acc, item) => {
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

    // Get sorted fiscal years (newest first)
    // Handle TTM and numeric years separately
    const fiscalYears = Object.keys(groupedData).sort((a, b) => {
      if (a === "TTM") return -1; // TTM always first
      if (b === "TTM") return 1;
      const aNum = parseInt(a) || 0;
      const bNum = parseInt(b) || 0;
      return bNum - aNum;
    });

    // Define metrics to display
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
        getValue: () => {
          // Calculate YoY growth if previous year data available
          return "-"; // Placeholder - would need previous year data to calculate
        },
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
        getValue: (item: IncomeStatementItem) => formatNumber(item.grossProfit),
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
        getValue: (item: IncomeStatementItem) => formatNumber(item.netIncome),
      },
      {
        key: "eps",
        label: "EPS",
        getValue: (item: IncomeStatementItem) => formatNumber(item.eps),
      },
      {
        key: "epsDiluted",
        label: "EPS Diluted",
        getValue: (item: IncomeStatementItem) => formatNumber(item.epsDiluted),
      },
    ];

    // Create rows
    return metrics.map((metric) => ({
      key: metric.key,
      metric: metric.label,
      ...fiscalYears.reduce((acc, year) => {
        const item = groupedData[year];
        acc[year] = item ? metric.getValue(item) : "-";
        return acc;
      }, {} as Record<string, string>),
      fiscalYears,
    }));
  }, [data]);

  // Create columns
  const columns: ColumnsType<any> = useMemo(() => {
    if (!data?.data || data.data.length === 0) {
      return [
        {
          title: "Metric",
          dataIndex: "metric",
          key: "metric",
          fixed: "left",
          width: 244,
        },
      ];
    }

    // Get unique fiscal years
    const fiscalYears = Array.from(
      new Set(data.data.map((item) => item.fiscalYear || item.period))
    )
      .filter(Boolean)
      .sort((a, b) => {
        const aNum = parseInt(a as string) || 0;
        const bNum = parseInt(b as string) || 0;
        return bNum - aNum;
      })
      .slice(0, 6); // Limit to 6 most recent years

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

    // Add dynamic columns for each fiscal year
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

    return baseColumns;
  }, [data, classes.metricCell]);

  if (error) {
    return <div>Error loading income statement: {error.message}</div>;
  }

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
  };

  const handleReportTypeChange = (_type: string) => {
    // TODO: Implement switching between Income, Balance Sheet, Cash Flow, Ratios
    // For now, only Income Statement is implemented
  };

  return (
    <Table
      title={() => (
        <FinancialsTableTitle
          companyName={companyName || `${symbol} Income Statement`}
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
