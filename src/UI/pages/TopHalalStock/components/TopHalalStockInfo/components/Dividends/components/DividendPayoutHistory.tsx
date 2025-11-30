import React, { useMemo, useState } from "react";
import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";

import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { useDividendHistory } from "../../../../../../../../api/services/financial-integration.hooks";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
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

const getDividendType = (frequency?: string | null) => {
  if (!frequency) {
    return "Regular";
  }

  const normalized = frequency.toLowerCase();
  if (normalized.includes("special")) {
    return "Special";
  }

  return "Regular";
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
        dividendType: getDividendType(item.frequency),
        frequency: formatFrequency(item.frequency),
        exDivDate: formatDate(item.date),
        recordDate: formatDate(item.recordDate),
      };
    });
  }, [dividends]);

  const tableData = useMemo<DividendPayoutHistoryRow[]>(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return allTableData.slice(startIndex, endIndex);
  }, [allTableData, currentPage, pageSize]);

  const columns = useMemo<ColumnsType<DividendPayoutHistoryRow>>(
    () => [
      {
        title: "Year",
        dataIndex: "year",
        key: "year",
        width: 200,
        render: (text: string) => <div>{text}</div>,
      },
      {
        title: "Amount",
        dataIndex: "amount",
        key: "amount",
        width: 160,
      },
      {
        title: "Adj. Amount",
        dataIndex: "adjAmount",
        key: "adjAmount",
        width: 160,
      },
      {
        title: "Dividend Type",
        dataIndex: "dividendType",
        key: "dividendType",
        width: 180,
      },
      {
        title: "Frequency",
        dataIndex: "frequency",
        key: "frequency",
        width: 180,
      },
      {
        title: "Ex-Div Date",
        dataIndex: "exDivDate",
        key: "exDivDate",
        width: 200,
      },
      {
        title: "Record Date",
        dataIndex: "recordDate",
        key: "recordDate",
        width: 200,
      },
    ],
    []
  );

  const tableLocale = useMemo(
    () => ({
      emptyText: error
        ? `Error loading dividend payout history: ${error.message}`
        : "No dividend payout history available",
    }),
    [error]
  );

  return (
    <div className={classes.container}>
      <Table
        title={() => (
          <div className={classes.header}>
            <h3 className={classes.title}>Dividend Payout History</h3>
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
            `${range[0]}-${range[1]} of ${total} dividend records`,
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
