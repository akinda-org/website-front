import React, { useMemo } from "react";
import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useHistoricalPriceEod } from "../../../../../../../../../src/api/services/financial-integration.hooks";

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
  consensusTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "left",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  currencyCell: {
    color: "#181d27",
    fontWeight: 500,
  },
  percentageCell: {
    color: "#181d27",
    fontWeight: 500,
  },
  analystCell: {
    color: "#181d27",
    fontWeight: 500,
  },
});

interface ConsensusDividendEstimatesProps {
  symbol?: string;
  from?: string;
  to?: string;
}

interface ConsensusDividendEstimatesRow {
  key: string;
  fiscalPeriodEnding: string;
  consensusRate: string;
  consensusYield: string;
  low: string;
  high: string;
  numberOfAnalysts: string;
}

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
};

const formatPercentage = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return `${value?.toFixed(2)}%`;
};

const formatNumber = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US").format(value);
};

const formatDate = (value?: string) => {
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

export const ConsensusDividendEstimates: React.FC<
  ConsensusDividendEstimatesProps
> = ({ symbol = "AAPL", from = "2025-10-07", to = "2025-11-07" }) => {
  const classes = useStyles();

  const { data, isLoading, error } = useHistoricalPriceEod(
    { symbol, from, to },
    {
      enabled: Boolean(symbol) && Boolean(from) && Boolean(to),
      refetchOnWindowFocus: false,
    }
  );

  const tableDataSource: ConsensusDividendEstimatesRow[] = useMemo(() => {
    if (!data?.data?.length) {
      return [];
    }

    return data.data.map((item, index) => ({
      key: `${item.symbol}-${item.date}-${index}`,
      fiscalPeriodEnding: formatDate(item.date),
      consensusRate: formatCurrency(item.dividend),
      consensusYield: formatPercentage(item.yield),
      low: formatCurrency(item.adjLow),
      high: formatCurrency(item.adjHigh),
      numberOfAnalysts: formatNumber(item.numberOfAnalysts),
    }));
  }, [data?.data]);

  const columns: ColumnType<ConsensusDividendEstimatesRow>[] = [
    {
      title: "Fiscal Period Ending",
      dataIndex: "fiscalPeriodEnding",
      key: "fiscalPeriodEnding",
      width: 180,
    },
    {
      title: "Consensus Rate",
      dataIndex: "consensusRate",
      key: "consensusRate",
      width: 140,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "Consensus Yield",
      dataIndex: "consensusYield",
      key: "consensusYield",
      width: 140,
      render: (text: string) => (
        <div className={classes.percentageCell}>{text}</div>
      ),
    },
    {
      title: "Low",
      dataIndex: "low",
      key: "low",
      width: 100,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "High",
      dataIndex: "high",
      key: "high",
      width: 100,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "# of Analysts",
      dataIndex: "numberOfAnalysts",
      key: "numberOfAnalysts",
      width: 120,
      render: (text: string) => (
        <div className={classes.analystCell}>{text}</div>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <Table<ConsensusDividendEstimatesRow>
        title={() => (
          <div className={classes.header}>
            <h3 className={classes.title}>Consensus Dividend Estimates</h3>
          </div>
        )}
        className={classes.consensusTable}
        columns={columns}
        dataSource={tableDataSource}
        pagination={false}
        bordered
        scroll={{ x: 800 }}
        size="middle"
        loading={isLoading}
        locale={{
          emptyText: error
            ? `Error loading dividend estimates: ${error.message}`
            : "No dividend estimates available",
        }}
      />
    </div>
  );
};
