import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { useBulkAnnualizedReturn } from "../../../../../../../../api/services/financial-integration.hooks";
import type { AnnualizedReturnData } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    padding: "20px",
    borderBottom: "1px solid var(--app-border)",
    backgroundColor: "var(--app-surface)",
  },
  title: {
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  financialTable: {
    "& .ant-table": {
      borderRadius: 0,
    },
    "& .ant-table-thead > tr > th": {
      backgroundColor: "var(--app-surface)",
      borderBottom: "1px solid var(--app-border)",
      padding: "16px",
      height: "50px",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: "1px solid var(--app-border)",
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
    color: "var(--app-text-muted)",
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
    color: "var(--app-text-muted)",
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: "var(--app-text-muted)",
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
  { key: "5D", label: "week1" },
  { key: "1M", label: "month1" },
  { key: "3M", label: "months3" },
  { key: "6M", label: "months6" },
  { key: "ytd", label: "ytd" },
  { key: "1Y", label: "year1" },
  { key: "3Y", label: "years3" },
  { key: "5Y", label: "years5" },
  { key: "10Y", label: "years10" },
];

// Format percentage value
const formatPercentage = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return "—";
  return `${value?.toFixed(2)}%`;
};

export const AnnualizedReturnTable = () => {
  const classes = useStyles();
  const { t } = useTranslation();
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

    return data.data.map((item) => ({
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
          <span className={classes.headerText}>{t("pages.topHalal.info.peers.symbol")}</span>
        </div>
      ),
      dataIndex: "symbol",
      key: "symbol",
      width: 110,
      fixed: "left",
      render: (text: string) => (
        <div className={classes.symbolCell}>{text}</div>
      ),
    };

    const periodColumns: ColumnType<AnnualizedReturnRow>[] = PERIODS.map(
      ({ label }) => ({
        title: (
          <div className={classes.headerCell}>
            <span className={classes.headerText}>
              {t(`pages.topHalal.info.peers.periods.${label}`)}
            </span>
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
  }, [classes, t]);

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
          {t("pages.topHalal.info.peers.failedAnnualizedReturn", {
            message: error.message,
          })}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.peers.noAnnualizedReturn")}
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
        <h3 className={classes.title}>{t("pages.topHalal.info.peers.annualizedReturnTitle")}</h3>
      </div>

      {renderContent()}
    </div>
  );
};
