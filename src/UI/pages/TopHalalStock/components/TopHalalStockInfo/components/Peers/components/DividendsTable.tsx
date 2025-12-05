import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useDividendsBulk } from "../../../../../../../../api/services/financial-integration.hooks";
import type { DividendHistoryItem } from "../../../../../../../../api/services/financial-integration.type";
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

interface DividendsRow {
  key: string;
  attribute: string;
  [symbol: string]: string | number;
}

// Map of dividends attributes to display labels
const DIVIDENDS_ATTRIBUTES: Array<{
  key: keyof DividendHistoryItem;
  label: string;
  formatAsPercentage?: boolean;
}> = [
  { key: "dividend", label: "Dividend" },
  { key: "yield", label: "Yield", formatAsPercentage: true },
  { key: "annualPayoutFWD", label: "Annual Payout" },
];

// Format number to readable format (e.g., 0.4 -> "0.40")
const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "—";
  return value?.toFixed(2);
};

// Format percentage (e.g., 2.15 -> "2.15%")
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "";
  if (isNaN(value)) return "";
  return `${value?.toFixed(2)}%`;
};

export const DividendsTable = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, error } = useDividendsBulk(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get the latest dividend data for each symbol
  const dividendsData = useMemo(() => {
    if (!data?.data) return [];

    return data.data
      .filter((item) => Boolean(item.symbol) && item.dividends?.length > 0)
      .map((item) => {
        // Get the most recent dividend (first item in array, or latest by date)
        const latestDividend = item.dividends[0];
        return {
          symbol: item.symbol,
          dividend: latestDividend,
        };
      });
  }, [data]);

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = dividendsData.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());

    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [dividendsData, requestSymbols]);

  // Create table rows from dividends attributes
  const tableData: DividendsRow[] = useMemo(() => {
    return DIVIDENDS_ATTRIBUTES.map(({ key, label, formatAsPercentage }) => {
      const row: DividendsRow = {
        key: key as string,
        attribute: label,
      };

      allSymbols.forEach((symbol) => {
        const dividendItem = dividendsData.find(
          (item) => item.symbol === symbol
        );

        if (dividendItem?.dividend) {
          const fieldValue =
            dividendItem.dividend[key as keyof DividendHistoryItem];
          const value = formatAsPercentage
            ? formatPercentage(fieldValue as number)
            : formatNumber(fieldValue as number);
          row[symbol] = value;
        } else {
          row[symbol] = "—";
        }
      });

      return row;
    });
  }, [dividendsData, allSymbols]);

  // Create dynamic columns based on available symbols
  const columns: ColumnType<DividendsRow>[] = useMemo(() => {
    const baseColumn: ColumnType<DividendsRow> = {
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

    const symbolColumns: ColumnType<DividendsRow>[] = allSymbols.map(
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
          {`Failed to load dividends data: ${error.message}`}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>No dividends data available.</div>
      );
    }

    // Calculate table width based on actual number of symbol columns
    const tableWidth = 150 + 150 * allSymbols.length; // Base column + symbol columns

    return (
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={false}
        bordered
        scroll={{
          x: tableWidth,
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
        <h3 className={classes.title}>Dividends</h3>
      </div>

      {renderContent()}
    </div>
  );
};
