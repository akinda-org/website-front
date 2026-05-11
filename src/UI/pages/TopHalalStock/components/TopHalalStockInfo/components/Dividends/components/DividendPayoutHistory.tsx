import React, { useMemo, useState } from "react";
import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";

import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { useDividendHistory } from "../../../../../../../../api/services/financial-integration.hooks";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
});

interface DividendPayoutHistoryProps {
  symbol?: string;
}

interface DividendPayoutHistoryRow {
  key: string;
  year: string;
  amount: string;
  adjAmount: string;
  dividendType: string;
  frequency: string;
  exDivDate: string;
  recordDate: string;
}

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
};

const formatDate = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
};

const getDividendType = (
  frequency?: string | null,
  regularLabel = "Regular",
  specialLabel = "Special",
) => {
  if (!frequency) {
    return regularLabel;
  }

  const normalized = frequency.toLowerCase();
  if (normalized.includes("special")) {
    return specialLabel;
  }

  return regularLabel;
};

const formatFrequency = (frequency?: string | null) => {
  if (!frequency) {
    return "—";
  }

  return frequency
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const DividendPayoutHistory: React.FC<DividendPayoutHistoryProps> = ({
  symbol = "AMZN",
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(16);

  const { data, isLoading, error } = useDividendHistory(
    { symbol },
    { enabled: Boolean(symbol), refetchOnWindowFocus: false }
  );

  const dividends = data?.data ?? [];

  const allTableData = useMemo<DividendPayoutHistoryRow[]>(() => {
    if (!dividends.length) {
      return [];
    }

    const sorted = [...dividends].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });

    let lastYear: string | null = null;

    return sorted.map((item, index) => {
      const parsedDate = new Date(item.date);
      const year = !Number.isNaN(parsedDate.getTime())
        ? parsedDate.getFullYear().toString()
        : "";
      const yearDisplay = year !== lastYear ? year : "";
      lastYear = year;

      return {
        key: `${item.symbol}-${item.date}-${index}`,
        year: yearDisplay,
        amount: formatCurrency(item.dividend ?? item.annualPayoutFWD),
        adjAmount: formatCurrency(item.adjDividend ?? item.dividend),
        dividendType: getDividendType(
          item.frequency,
          t("pages.topHalal.info.dividends.payoutHistory.regular"),
          t("pages.topHalal.info.dividends.payoutHistory.special"),
        ),
        frequency: formatFrequency(item.frequency),
        exDivDate: formatDate(item.date),
        recordDate: formatDate(item.recordDate),
      };
    });
  }, [dividends, t]);

  const tableData = useMemo<DividendPayoutHistoryRow[]>(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return allTableData.slice(startIndex, endIndex);
  }, [allTableData, currentPage, pageSize]);

  const columns = useMemo<ColumnsType<DividendPayoutHistoryRow>>(
    () => [
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.year"),
        dataIndex: "year",
        key: "year",
        width: 200,
        render: (text: string) => <div>{text}</div>,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.amount"),
        dataIndex: "amount",
        key: "amount",
        width: 160,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.adjAmount"),
        dataIndex: "adjAmount",
        key: "adjAmount",
        width: 160,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.dividendType"),
        dataIndex: "dividendType",
        key: "dividendType",
        width: 180,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.frequency"),
        dataIndex: "frequency",
        key: "frequency",
        width: 180,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.exDivDate"),
        dataIndex: "exDivDate",
        key: "exDivDate",
        width: 200,
      },
      {
        title: t("pages.topHalal.info.dividends.payoutHistory.recordDate"),
        dataIndex: "recordDate",
        key: "recordDate",
        width: 200,
      },
    ],
    [t]
  );

  const tableLocale = useMemo(
    () => ({
      emptyText: error
        ? t("pages.topHalal.info.dividends.payoutHistory.errorLoading", {
            message: error.message,
          })
        : t("pages.topHalal.info.dividends.payoutHistory.noData"),
    }),
    [error, t]
  );

  return (
    <div className={classes.container}>
      <Table
        title={() => (
          <div className={classes.header}>
            <h3 className={classes.title}>
              {t("pages.topHalal.info.dividends.payoutHistory.title")}
            </h3>
          </div>
        )}
        columns={columns}
        dataSource={tableData}
        loading={isLoading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: allTableData.length,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            t("pages.topHalal.info.dividends.payoutHistory.recordsTotal", {
              from: range[0],
              to: range[1],
              total,
            }),
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size || 16);
          },
          onShowSizeChange: (_, size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
        bordered
        scroll={{ x: 900 }}
        size="middle"
        rowKey="key"
        locale={tableLocale}
      />
    </div>
  );
};
