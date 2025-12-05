import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useBulkAnnualizedReturn } from "../../../../../../../../api/services/financial-integration.hooks";
import type { AnnualizedReturnData } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
  },
  title: {
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
  },
  financialTable: {
    "& .ant-table": {
      borderRadius: 0,
    },
    "& .ant-table-thead > tr > th": {
      backgroundColor: "white",
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px",
      height: "50px",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  symbolCell: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
    textAlign: "left",
  },
  valueCell: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    textAlign: "left",
  },
  positiveValue: {
    color: "#079455", // success-primary-600
  },
  negativeValue: {
    color: "#d92d20", // error-primary-600
  },
  headerCell: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  headerText: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
    color: Color.text.quaternary["500"],
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: Color.text.quaternary["500"],
  },
});

interface AnnualizedReturnRow {
  key: string;
  symbol: string;
  [period: string]: string | number;
}

// Map of periods to display labels and API keys
const PERIODS: Array<{
  key: keyof AnnualizedReturnData;
  label: string;
}> = [
  { key: "5D", label: "1 Week" },
  { key: "1M", label: "1 Month" },
  { key: "3M", label: "3 Months" },
  { key: "6M", label: "6 Months" },
  { key: "ytd", label: "YTD" },
  { key: "1Y", label: "1 Year" },
  { key: "3Y", label: "3 Years" },
  { key: "5Y", label: "5 Years" },
  { key: "10Y", label: "10 Years" },
];

// Format percentage value
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return "—";
  return `${value?.toFixed(2)}%`;
};

export const AnnualizedReturnTable = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, error } = useBulkAnnualizedReturn(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get annualized return data for each symbol
  const annualizedReturnData = useMemo(() => {
    if (!data?.data) return [];

    return data.data
      .filter((item) => Boolean(item.symbol) && Boolean(item.annualizedReturn))
      .map((item) => ({
        symbol: item.symbol,
        returnData: item.annualizedReturn,
      }));
  }, [data]);

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = annualizedReturnData.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());

    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [annualizedReturnData, requestSymbols]);

  // Create table rows from annualized return data
  const tableData: AnnualizedReturnRow[] = useMemo(() => {
    return allSymbols.map((symbol) => {
      const returnDataItem = annualizedReturnData.find(
        (item) => item.symbol === symbol
      );
      const returnData = returnDataItem?.returnData;

      const row: AnnualizedReturnRow = {
        key: symbol,
        symbol,
      };

      PERIODS.forEach(({ key, label }) => {
        const value = returnData?.[key];
        if (typeof value === "number") {
          row[label] = formatPercentage(value);
        } else {
          row[label] = "—";
        }
      });

      return row;
    });
  }, [annualizedReturnData, allSymbols]);

  // Create columns
  const columns: ColumnType<AnnualizedReturnRow>[] = useMemo(() => {
    const baseColumn: ColumnType<AnnualizedReturnRow> = {
      title: (
        <div className={classes.headerCell}>
          <span className={classes.headerText}>Symbol</span>
        </div>
      ),
      dataIndex: "symbol",
      key: "symbol",
      width: 150,
      fixed: "left",
      render: (text: string) => (
        <div className={classes.symbolCell}>{text}</div>
      ),
    };

    const periodColumns: ColumnType<AnnualizedReturnRow>[] = PERIODS.map(
      ({ label }) => ({
        title: (
          <div className={classes.headerCell}>
            <span className={classes.headerText}>{label}</span>
          </div>
        ),
        dataIndex: label,
        key: label,
        width: 120,
        align: "left" as const,
        render: (value: string | number) => {
          const numValue =
            typeof value === "string" ? parseFloat(value) : value;
          if (isNaN(numValue)) {
            return <div className={classes.valueCell}>—</div>;
          }

          const isPositive = numValue >= 0;
          const cellClass = `${classes.valueCell} ${
            isPositive ? classes.positiveValue : classes.negativeValue
          }`;

          return <div className={cellClass}>{value}</div>;
        },
      })
    );

    return [baseColumn, ...periodColumns];
  }, [classes]);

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
          {`Failed to load annualized return data: ${error.message}`}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>
          No annualized return data available.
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
          x: 150 + 120 * PERIODS.length,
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
        <h3 className={classes.title}>Annualized Return %</h3>
      </div>

      {renderContent()}
    </div>
  );
};
