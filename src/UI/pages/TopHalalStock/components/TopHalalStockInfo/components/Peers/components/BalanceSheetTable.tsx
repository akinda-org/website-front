import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useBulkBalanceSheet } from "../../../../../../../../api/services/financial-integration.hooks";
import type { BalanceSheetItem } from "../../../../../../../../api/services/financial-integration.type";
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

interface BalanceSheetRow {
  key: string;
  attribute: string;
  [symbol: string]: string | number;
}

// Map of balance sheet attributes to display labels
// Ordered according to user requirements
const BALANCE_SHEET_ATTRIBUTES: Array<{
  key: keyof BalanceSheetItem | "cashGrows";
  label: string;
  isPercentage?: boolean;
}> = [
  { key: "cashAndCashEquivalents", label: "Cash & Equivalents" },
  { key: "shortTermInvestments", label: "Short-Term Investment" },
  { key: "cashAndShortTermInvestments", label: "Cash - Short Term Investment" },
  { key: "cashGrows", label: "Cash Grows", isPercentage: true },
  { key: "accountsReceivables", label: "Accounts Receivable" },
  { key: "otherReceivables", label: "Other Receivable" },
  { key: "netReceivables", label: "Receivable" },
  { key: "inventory", label: "Inventory" },
  { key: "prepaids", label: "Prepaid Expenses" },
  // Restricted cash - not available in API, skipped
  { key: "totalCurrentAssets", label: "Total Current Assets" },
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

// Format percentage (e.g., 0.15 -> "15.00%")
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "—";
  if (isNaN(value)) return "—";
  return `${(value * 100)?.toFixed(2)}%`;
};

// Calculate percentage change between two values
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
  ) {
    return null;
  }
  return (current - previous) / previous;
};

export const BalanceSheetTable = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, error } = useBulkBalanceSheet(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get balance sheet data for each symbol
  // For cash grows calculation, we need current and previous period
  const balanceSheetData = useMemo(() => {
    if (!data?.data) return [];

    return data.data
      .filter((item) => Boolean(item.symbol) && item.balanceSheet?.length > 0)
      .map((item) => {
        // Get the most recent balance sheet (first item) and previous one (second item)
        const currentStatement = item.balanceSheet[0];
        const previousStatement = item.balanceSheet[1] || null;

        return {
          symbol: item.symbol,
          currentStatement,
          previousStatement,
        };
      });
  }, [data]);

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = balanceSheetData.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());
    
    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [balanceSheetData, requestSymbols]);

  // Create table rows from balance sheet attributes
  const tableData: BalanceSheetRow[] = useMemo(() => {
    return BALANCE_SHEET_ATTRIBUTES.map(({ key, label, isPercentage }) => {
      const row: BalanceSheetRow = {
        key: key as string,
        attribute: label,
      };

      allSymbols.forEach((symbol) => {
        const balanceSheetItem = balanceSheetData.find(
          (item) => item.symbol === symbol
        );

        if (balanceSheetItem) {
          const { currentStatement, previousStatement } = balanceSheetItem;
          let value: string;

          if (key === "cashGrows") {
            // Calculate percentage change for cash grows
            const currentCash = currentStatement.cashAndCashEquivalents;
            const previousCash = previousStatement?.cashAndCashEquivalents;
            const percentageChange = calculatePercentageChange(
              currentCash,
              previousCash
            );
            value = formatPercentage(percentageChange);
          } else {
            const fieldValue = currentStatement[key as keyof BalanceSheetItem];
            value = isPercentage
              ? formatPercentage(fieldValue as number)
              : formatNumber(fieldValue as number);
          }

          row[symbol] = value;
        } else {
          row[symbol] = "—";
        }
      });

      return row;
    });
  }, [balanceSheetData, allSymbols]);

  // Create dynamic columns based on available symbols
  const columns: ColumnType<BalanceSheetRow>[] = useMemo(() => {
    const baseColumn: ColumnType<BalanceSheetRow> = {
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

    const symbolColumns: ColumnType<BalanceSheetRow>[] = allSymbols.map(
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
          {`Failed to load balance sheet data: ${error.message}`}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>
          No balance sheet data available.
        </div>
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
        <h3 className={classes.title}>Balance Sheet</h3>
      </div>

      {renderContent()}
    </div>
  );
};
