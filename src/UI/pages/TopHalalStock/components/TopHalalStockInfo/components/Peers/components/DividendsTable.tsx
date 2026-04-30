import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { useDividendsBulk } from "../../../../../../../../api/services/financial-integration.hooks";
import type { DividendHistoryItem } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid var(--app-border)",
    backgroundColor: "var(--app-surface)",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  financialTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "left",
      fontWeight: 600,
      fontSize: "12px",
      color: "var(--app-text-muted)",
      borderBottom: "1px solid var(--app-border)",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: "1px solid var(--app-border)",
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  valueCell: {
    textAlign: "left",
    fontSize: "14px",
    fontWeight: 500,
    color: "var(--app-text-heading)",
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: "var(--app-text-muted)",
  },
});

interface DividendsRow {
  key: string;
  attribute: string;
  [symbol: string]: string | number;
}

const DIVIDENDS_ATTR_DEFS: Array<{
  key: keyof DividendHistoryItem;
  labelKey: string;
  formatAsPercentage?: boolean;
}> = [
  { key: "dividend", labelKey: "dividend" },
  { key: "yield", labelKey: "tableYield", formatAsPercentage: true },
  { key: "annualPayoutFWD", labelKey: "annualPayout" },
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
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const dividendsAttributes = useMemo(
    () =>
      DIVIDENDS_ATTR_DEFS.map((def) => ({
        ...def,
        label: t(`pages.topHalal.info.financials.labels.${def.labelKey}`),
      })),
    [t],
  );

  const { data, isLoading, error } = useDividendsBulk(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get the latest dividend data for each symbol
  const dividendsData = useMemo(() => {
    if (!data?.data) return [];

    return data.data.map((item) => {
      // Get the most recent dividend (first item in array, or latest by date)
      const latestDividend = item?.dividends?.[0];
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
    return dividendsAttributes.map(({ key, label, formatAsPercentage }) => {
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
  }, [dividendsData, allSymbols, dividendsAttributes]);

  const metricTitle = t("pages.topHalal.info.financials.metric");

  // Create dynamic columns based on available symbols
  const columns: ColumnType<DividendsRow>[] = useMemo(() => {
    const baseColumn: ColumnType<DividendsRow> = {
      title: metricTitle,
      dataIndex: "attribute",
      key: "attribute",
      width: 150,
      fixed: "left",
      render: (text: string) => (
        <div
          style={{
            fontWeight: 600,
            color: "var(--app-text-heading)",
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
        align: "left" as const,
        render: (value: string | number) => (
          <div className={classes.valueCell}>{String(value)}</div>
        ),
      })
    );

    return [baseColumn, ...symbolColumns];
  }, [allSymbols, classes.valueCell, metricTitle]);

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
          {t("pages.topHalal.info.peers.failedDividends", {
            message: error.message,
          })}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>{t("pages.topHalal.info.peers.noDividends")}</div>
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
        <h3 className={classes.title}>{t("pages.topHalal.info.peers.dividendsTitle")}</h3>
      </div>

      {renderContent()}
    </div>
  );
};
