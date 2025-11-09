import React, { useMemo } from "react";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { useBeneficialOwnership } from "../../../../../../../../api/services/financial-integration.hooks";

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
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 24px",
    borderTop: `1px solid ${Color.border.secondary}`,
  },
  pageInfo: {
    fontSize: "14px",
    color: Color.text.quaternary["500"],
  },
  paginationButtons: {
    display: "flex",
    gap: "8px",
  },
  prevButton: {
    borderRadius: "8px",
    border: `1px solid ${Color.border.secondary}`,
    color: Color.text.quaternary["500"],
    backgroundColor: "white",
    "&:hover": {
      borderColor: Color.border.primary,
    },
    "&:disabled": {
      backgroundColor: "#f5f5f5",
      borderColor: Color.border.secondary,
      color: Color.text.quaternary["500"],
    },
  },
  nextButton: {
    borderRadius: "8px",
    border: `1px solid ${Color.brand.solid}`,
    color: Color.brand.solid,
    backgroundColor: "white",
    "&:hover": {
      backgroundColor: Color.brand.solid,
      color: "white",
    },
  },
  guruName: {
    color: "#6B7280",
    fontWeight: "500",
  },
  sharesNumber: {
    color: "#6B7280",
    fontWeight: "500",
  },
  percentage: {
    color: "#6B7280",
    fontWeight: "500",
  },
  currentValue: {
    color: "#6B7280",
    fontWeight: "500",
  },
  weighting: {
    color: "#6B7280",
    fontWeight: "500",
  },
  fillingDate: {
    color: "#6B7280",
    fontWeight: "500",
  },
});

interface TopFundHoldersProps {
  symbol?: string;
}

interface TopFundHoldersRow {
  key: string;
  guru: string;
  currentShares: string;
  currentSharesValue: number | null;
  percentOfShareOutstanding: string;
  percentOfShareOutstandingValue: number | null;
  currentValue: string;
  currentValueValue: number | null;
  percentOfTotalAssetsManaged: string;
  percentOfTotalAssetsManagedValue: number | null;
  filingDate: string;
  filingDateRaw: string | null;
  sourceUrl?: string;
}

const formatNumber = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  const parsedValue = Number.parseFloat(value);

  if (Number.isNaN(parsedValue)) {
    return value;
  }

  return new Intl.NumberFormat("en-US").format(parsedValue);
};

const formatPercentage = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  const parsedValue = Number.parseFloat(value);

  if (Number.isNaN(parsedValue)) {
    return value;
  }

  return `${parsedValue.toFixed(2)}%`;
};

const formatCurrency = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  const parsedValue = Number.parseFloat(value);

  if (Number.isNaN(parsedValue)) {
    return value;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(parsedValue);
};

const parseNumber = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const parsedValue = Number.parseFloat(value);

  if (Number.isNaN(parsedValue)) {
    return null;
  }

  return parsedValue;
};

const formatDate = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch (error) {
    return value;
  }
};

export const TopFundHolders: React.FC<TopFundHoldersProps> = ({
  symbol = "AAPL",
}) => {
  const classes = useStyles();

  const pageSize = 10;

  const { data, isLoading, error } = useBeneficialOwnership(
    { symbol },
    {
      enabled: Boolean(symbol),
      refetchOnWindowFocus: false,
    }
  );

  const tableDataSource: TopFundHoldersRow[] = useMemo(() => {
    if (!data?.data?.length) {
      return [];
    }

    return data.data.map((item, index) => ({
      key: `${item.cik}-${item.nameOfReportingPerson}-${item.filingDate}-${index}`,
      guru: item.nameOfReportingPerson,
      currentShares: formatNumber(item.amountBeneficiallyOwned),
      currentSharesValue: parseNumber(item.amountBeneficiallyOwned),
      percentOfShareOutstanding: formatPercentage(item.percentOfClass),
      percentOfShareOutstandingValue: parseNumber(item.percentOfClass),
      currentValue: formatCurrency(item.currentValue),
      currentValueValue: parseNumber(item.currentValue),
      percentOfTotalAssetsManaged: formatPercentage(
        item.percentOfTotalAssetsManaged
      ),
      percentOfTotalAssetsManagedValue: parseNumber(
        item.percentOfTotalAssetsManaged
      ),
      filingDate: formatDate(item.filingDate),
      filingDateRaw: item.filingDate ?? null,
      sourceUrl: item.url,
    }));
  }, [data?.data]);

  const columns: ColumnType<TopFundHoldersRow>[] = [
    {
      title: "Guru",
      dataIndex: "guru",
      key: "guru",
      width: 220,
      sorter: (a, b) => a.guru.localeCompare(b.guru),
      render: (text: string) => (
        <span className={classes.guruName}>{text}</span>
      ),
    },
    {
      title: "Current Shares",
      dataIndex: "currentShares",
      key: "currentShares",
      width: 180,
      sorter: (a, b) =>
        (a.currentSharesValue ?? 0) - (b.currentSharesValue ?? 0),
      render: (text: string) => (
        <span className={classes.sharesNumber}>{text}</span>
      ),
    },
    {
      title: "% of Shares Outstanding",
      dataIndex: "percentOfShareOutstanding",
      key: "percentOfShareOutstanding",
      width: 200,
      sorter: (a, b) =>
        (a.percentOfShareOutstandingValue ?? 0) -
        (b.percentOfShareOutstandingValue ?? 0),
      render: (text: string) => (
        <span className={classes.percentage}>{text}</span>
      ),
    },
    {
      title: "Current Value",
      dataIndex: "currentValue",
      key: "currentValue",
      width: 180,
      sorter: (a, b) => (a.currentValueValue ?? 0) - (b.currentValueValue ?? 0),
      render: (text: string) => (
        <span className={classes.currentValue}>{text}</span>
      ),
    },
    {
      title: "% of Total Assets Managed",
      dataIndex: "percentOfTotalAssetsManaged",
      key: "percentOfTotalAssetsManaged",
      width: 240,
      sorter: (a, b) =>
        (a.percentOfTotalAssetsManagedValue ?? 0) -
        (b.percentOfTotalAssetsManagedValue ?? 0),
      render: (text: string) => (
        <span className={classes.weighting}>{text}</span>
      ),
    },
    {
      title: "Filing Date",
      dataIndex: "filingDate",
      key: "filingDate",
      width: 140,
      sorter: (a, b) => {
        const dateA = a.filingDateRaw ? new Date(a.filingDateRaw).getTime() : 0;
        const dateB = b.filingDateRaw ? new Date(b.filingDateRaw).getTime() : 0;
        return dateA - dateB;
      },
      render: (text: string) => (
        <span className={classes.fillingDate}>{text}</span>
      ),
    },
    {
      title: "Source",
      dataIndex: "sourceUrl",
      key: "sourceUrl",
      width: 140,
      render: (text?: string) =>
        text ? (
          <a href={text} target="_blank" rel="noopener noreferrer">
            View Filing
          </a>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Top Fund Holders</h3>
      </div>

      <Table
        columns={columns}
        dataSource={tableDataSource}
        pagination={{
          pageSize,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} holders`,
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20, 50],
          showQuickJumper: true,
          defaultCurrent: 1,
        }}
        bordered
        scroll={{ x: 1300 }}
        size="middle"
        loading={isLoading}
        locale={{
          emptyText: error
            ? `Error loading fund holders: ${error.message}`
            : "No fund holder data available",
        }}
      />
    </div>
  );
};
