import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useBulkCashFlowStatement } from "../../../../../../../../api/services/financial-integration.hooks";
import type { CashFlowStatementItem } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  financialTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  valueCell: {
    textAlign: "right",
    fontSize: "14px",
    fontWeight: 500,
    color: "#181d27",
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: Color.text.quaternary["500"],
  },
});

interface CashFlowRow {
  key: string;
  attribute: string;
  [symbol: string]: string | number;
}

// Map of cash flow attributes to display labels
// Ordered according to user requirements
const CASH_FLOW_ATTRIBUTES: Array<{
  key: keyof CashFlowStatementItem;
  label: string;
}> = [
  { key: "netIncome", label: "Net Income" },
  { key: "depreciationAndAmortization", label: "Depreciation & Amortization" },
  // Asset Writedown & Restructuring Costs - not available in API, skipped
  { key: "stockBasedCompensation", label: "Stock-Based Compensation" },
  { key: "otherNonCashItems", label: "Other Operating Activities" },
  // { key: "accountsReceivables", label: "Change in Accounts Receivable" },
  // { key: "inventory", label: "Change in Inventory" },
  // { key: "accountsPayables", label: "Change in Accounts Payable" },
  // Change in Unearned Revenue - not available in API, skipped
  // Change in Other Net Operating Assets - using otherWorkingCapital
  { key: "otherWorkingCapital", label: "Change in Other Net Operating Assets" },
  { key: "operatingCashFlow", label: "Operating Cash Flow" },
];

// Format number to readable format (e.g., 3698000000 -> "3.70B")
const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "—";
  if (value === 0) return "0";

  const absValue = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absValue >= 1e12) {
    return `${sign}${(absValue / 1e12)?.toFixed(2)}T`;
  }
  if (absValue >= 1e9) {
    return `${sign}${(absValue / 1e9)?.toFixed(2)}B`;
  }
  if (absValue >= 1e6) {
    return `${sign}${(absValue / 1e6)?.toFixed(2)}M`;
  }
  if (absValue >= 1e3) {
    return `${sign}${(absValue / 1e3)?.toFixed(2)}K`;
  }
  return `${sign}${absValue?.toFixed(2)}`;
};

export const CashFlowTable = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, error } = useBulkCashFlowStatement(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get the latest cash flow statement for each symbol (TTM - most recent period)
  const cashFlowData = useMemo(() => {
    if (!data?.data) return [];

    return data.data
      .filter(
        (item) => Boolean(item.symbol) && item.cashFlowStatement?.length > 0
      )
      .map((item) => {
        // Get the most recent cash flow statement (first item in array, or latest by date)
        const latestStatement = item.cashFlowStatement[0];
        return {
          symbol: item.symbol,
          statement: latestStatement,
        };
      });
  }, [data]);

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = cashFlowData.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());
    
    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [cashFlowData, requestSymbols]);

  // Create table rows from cash flow attributes
  const tableData: CashFlowRow[] = useMemo(() => {
    return CASH_FLOW_ATTRIBUTES.map(({ key, label }) => {
      const row: CashFlowRow = {
        key: key as string,
        attribute: label,
      };

      allSymbols.forEach((symbol) => {
        const cashFlowItem = cashFlowData.find(
          (item) => item.symbol === symbol
        );
        
        if (cashFlowItem?.statement) {
          const value = cashFlowItem.statement[key];
          row[symbol] = formatNumber(value as number);
        } else {
          row[symbol] = "—";
        }
      });

      return row;
    });
  }, [cashFlowData, allSymbols]);

  // Create dynamic columns based on available symbols
  const columns: ColumnType<CashFlowRow>[] = useMemo(() => {
    const baseColumn: ColumnType<CashFlowRow> = {
      title: "",
      dataIndex: "attribute",
      key: "attribute",
      width: 150,
      fixed: "left",
      render: (text: string) => (
        <div
          style={{
            fontWeight: 600,
            color: "#181d27",
            textAlign: "left",
          }}
        >
          {text}
        </div>
      ),
    };

    const symbolColumns: ColumnType<CashFlowRow>[] = allSymbols.map(
      (symbol) => ({
        title: symbol,
        dataIndex: symbol,
        key: symbol,
        width: 150,
        align: "right" as const,
        render: (value: string | number) => (
          <div className={classes.valueCell}>{String(value)}</div>
        ),
      })
    );

    return [baseColumn, ...symbolColumns];
  }, [allSymbols, classes.valueCell]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={classes.stateMessage}>
          <Spin />
        </div>
      );
    }

    if (error) {
      return (
        <div className={classes.stateMessage}>
          {`Failed to load cash flow data: ${error.message}`}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>No cash flow data available.</div>
      );
    }

    return (
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={false}
        bordered
        scroll={{
          x: 150 * allSymbols.length + 250,
          ...(isMobile ? { y: 400 } : {}),
        }}
        size="middle"
        className={classes.financialTable}
      />
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Cash Flow Statement </h3>
      </div>

      {renderContent()}
    </div>
  );
};
