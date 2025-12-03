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

  // Create table rows from dividends attributes
  const tableData: DividendsRow[] = useMemo(() => {
    if (!dividendsData.length) return [];

    return DIVIDENDS_ATTRIBUTES.map(({ key, label, formatAsPercentage }) => {
      const row: DividendsRow = {
        key: key as string,
        attribute: label,
      };

      dividendsData.forEach(({ symbol, dividend }) => {
        const fieldValue = dividend[key as keyof DividendHistoryItem];
        const value = formatAsPercentage
          ? formatPercentage(fieldValue as number)
          : formatNumber(fieldValue as number);
        row[symbol] = value;
      });

      return row;
    });
  }, [dividendsData]);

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

    const symbolColumns: ColumnType<DividendsRow>[] = dividendsData.map(
      ({ symbol }) => ({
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

    // Add empty placeholder columns if we have less than 3 symbol columns
    // to keep columns in their original positions
    const placeholderColumns: ColumnType<DividendsRow>[] = [];
    const missingColumns = 4 - symbolColumns.length;
    if (missingColumns > 0) {
      for (let i = 0; i < missingColumns; i++) {
        placeholderColumns.push({
          title: "",
          dataIndex: `placeholder_${i}`,
          key: `placeholder_${i}`,
          width: 150,
          align: "right" as const,
          render: () => <div className={classes.valueCell}></div>,
        });
      }
    }

    return [baseColumn, ...symbolColumns, ...placeholderColumns];
  }, [dividendsData, classes.valueCell]);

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

    if (!dividendsData.length || !tableData.length) {
      return (
        <div className={classes.stateMessage}>No dividends data available.</div>
      );
    }

    // Calculate table width: always use width for 3 columns minimum
    const tableWidth = 250 + 150 * 4; // Base column + 3 symbol columns (or placeholders)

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
