import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { useBulkIncomeStatement } from "../../../../../../../../api/services/financial-integration.hooks";
import type { IncomeStatementItem } from "../../../../../../../../api/services/financial-integration.type";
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
      textAlign: "center",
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

interface IncomeStatementRow {
  key: string;
  attribute: string;
  [symbol: string]: string | number;
}

const INCOME_STATEMENT_ATTR_DEFS: Array<{
  key: keyof IncomeStatementItem;
  labelKey: string;
}> = [
  { key: "revenue", labelKey: "revenue" },
  { key: "grossProfit", labelKey: "revenueGrowsShort" },
  { key: "costOfRevenue", labelKey: "costOfRevenue" },
  { key: "grossProfit", labelKey: "grossProfit" },
  {
    key: "generalAndAdministrativeExpenses",
    labelKey: "sellingGeneralAdmin",
  },
  { key: "researchAndDevelopmentExpenses", labelKey: "researchDevelopmentComma" },
  { key: "operatingExpenses", labelKey: "otherOperatingExpenses" },
  { key: "operatingIncome", labelKey: "operatingIncome" },
  { key: "interestExpense", labelKey: "interestExpensePlural" },
  { key: "interestIncome", labelKey: "interestIncomeInvest" },
];

// Truncate number to two decimals without rounding
const truncateToTwoDecimals = (value: number): string => {
  const truncated = Math.trunc(value * 100) / 100;
  return truncated.toFixed(2);
};

// Format number to readable format (e.g., 3698000000 -> "3.70B")
const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "—";
  if (value === 0) return "0";

  const absValue = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absValue >= 1e12) {
    return `${sign}${truncateToTwoDecimals(absValue / 1e12)}T`;
  }
  if (absValue >= 1e9) {
    return `${sign}${truncateToTwoDecimals(absValue / 1e9)}B`;
  }
  if (absValue >= 1e6) {
    return `${sign}${truncateToTwoDecimals(absValue / 1e6)}M`;
  }
  if (absValue >= 1e3) {
    return `${sign}${truncateToTwoDecimals(absValue / 1e3)}K`;
  }
  return `${sign}${truncateToTwoDecimals(absValue)}`;
};

export const IncomeStatementTable = () => {
  const classes = useStyles();
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const incomeStatementAttributes = useMemo(
    () =>
      INCOME_STATEMENT_ATTR_DEFS.map((def) => ({
        ...def,
        label: t(`pages.topHalal.info.financials.labels.${def.labelKey}`),
      })),
    [t],
  );

  const { data, isLoading, error } = useBulkIncomeStatement(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  // Get the latest income statement for each symbol (TTM - most recent period)
  const incomeStatementData = useMemo(() => {
    if (!data?.data) return [];

    return data.data.map((item) => {
      // Get the most recent income statement (first item in array, or latest by date)
      const latestStatement = item.incomeStatement[0];
      return {
        symbol: item.symbol,
        statement: latestStatement,
      };
    });
  }, [data]);

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = incomeStatementData.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());

    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [incomeStatementData, requestSymbols]);

  // Create table rows from income statement attributes
  const tableData: IncomeStatementRow[] = useMemo(() => {
    return incomeStatementAttributes.map(({ key, label }, index) => {
      const row: IncomeStatementRow = {
        key: `${key}-${index}`, // Use index to make unique keys for duplicate grossProfit
        attribute: label,
      };

      allSymbols.forEach((symbol) => {
        const statementItem = incomeStatementData.find(
          (item) => item.symbol === symbol
        );

        if (statementItem?.statement) {
          const fieldValue =
            statementItem.statement[key as keyof IncomeStatementItem];
          const value = formatNumber(fieldValue as number);
          row[symbol] = value;
        } else {
          row[symbol] = "—";
        }
      });

      return row;
    });
  }, [incomeStatementData, allSymbols, incomeStatementAttributes]);

  const metricTitle = t("pages.topHalal.info.financials.metric");

  // Create dynamic columns based on available symbols
  const columns: ColumnType<IncomeStatementRow>[] = useMemo(() => {
    const baseColumn: ColumnType<IncomeStatementRow> = {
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

    const symbolColumns: ColumnType<IncomeStatementRow>[] = allSymbols.map(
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
          {t("pages.topHalal.info.peers.failedIncomeStatement", {
            message: error.message,
          })}
        </div>
      );
    }

    if (!tableData.length) {
      return (
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.peers.noIncomeStatement")}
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
        <h3 className={classes.title}>{t("pages.topHalal.info.peers.incomeStatementTitle")}</h3>
      </div>
      {renderContent()}
    </div>
  );
};
