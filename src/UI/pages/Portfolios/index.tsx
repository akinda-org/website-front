import { Divider } from "antd";
import type { ColumnType } from "antd/es/table";
import dayjs from "dayjs";
import React from "react";
import type { PortfolioStock } from "../../../api/services/portfolio.type";
import { TrashtIcon } from "../../../assets/icons";
import Table from "../../components/CustomAntdComponents/Table";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import ChartsBlock from "./ChartsBlock";
import { EmptyPortfolioState } from "./components/EmptyPortfolioState";
import { PortfoliosProvider, usePortfoliosContext } from "./Portfolios.context";
import { TopBlockPortfolios } from "./TopBlockPortfolios";
import { LoadingSpinner } from "../../../router/LoadingSpinner";
import { usePortfolioAnalytics } from "../../../api/services/portfolio.hooks";
import { useAuth } from "../../../api/auth/hooks";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { Link } from "react-router-dom";
import { Tag } from "../../components/Tag/Tag";
import { getSignalTagColor } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

// Helper function to determine if value is positive or negative and return color
const getValueColor = (value: string | number | undefined): string | null => {
  if (value === undefined || value === null) return null;

  const valueStr = String(value);

  // For formatted change values (like "+1.23%" or "-1.23%")
  // Check if string contains "+" (positive change)
  if (valueStr.includes("+")) {
    return "#10B981"; // positive (green)
  }
  // Check if string starts with "-" or contains "-" without "+" (negative change)
  if (
    valueStr.startsWith("-") ||
    (valueStr.includes("-") && !valueStr.includes("+"))
  ) {
    return "#EF4444"; // negative (red)
  }

  // Parse numeric value
  const numValue = typeof value === "number" ? value : parseFloat(valueStr);
  if (isNaN(numValue)) return null;

  return numValue >= 0 ? "#10B981" : "#EF4444";
};

const PortfoliosContent: React.FC = () => {
  const { user } = useAuth();
  const {
    isEmpty,
    stocks,
    stocksPagination,
    stocksQuery,
    setStocksQuery,
    isStocksLoading,
    isStocksFetching,
    deleteStock,
    isLoading: isPortfoliosLoading,
    is402Error,
    selectedPortfolioId,
  } = usePortfoliosContext();
  const {
    data: analyticsResponse,
    isLoading: isAnalyticsLoading,
    isFetching: isAnalyticsFetching,
  } = usePortfolioAnalytics(selectedPortfolioId);

  const columns: ColumnType<PortfolioStock>[] = [
    {
      title: "Ticker",
      dataIndex: "ticker",
      key: "ticker",
      render: (ticker) => (
        <Link to={`/symbol/${ticker}`}>
          <div style={{ color: "#7F56D9" }}>{ticker || "-"}</div>
        </Link>
      ),
    },
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      ellipsis: true,
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      ellipsis: true,
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Current Price",
      dataIndex: "current_price",
      key: "current_price",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Change",
      dataIndex: "change",
      key: "change",
      render: (value: number) => {
        // Handle undefined/null values and show 0 for zero values
        const numValue = value ?? 0;
        const displayText = `${numValue.toFixed(2)}%`;
        const color = getValueColor(numValue);
        return color ? (
          <span style={{ color, fontWeight: "500" }}>{displayText}</span>
        ) : (
          <span>{displayText}</span>
        );
      },
    },
    {
      title: "Value",
      dataIndex: "value",
      key: "value",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Analyst Rating",
      dataIndex: "analyst_rating",
      key: "analyst_rating",
      render: (rating: string) =>
        rating ? (
          <Tag color={getSignalTagColor(rating)}>
            {rating
              .replace(/-/g, " ")
              .replace(/\b\w/g, (char: string) => char.toUpperCase())}
          </Tag>
        ) : (
          <Tag>–</Tag>
        ),
    },
    {
      title: "Added",
      dataIndex: "added_at",
      key: "added_at",
      render: (value: string) =>
        value ? dayjs(value).format("DD-MM-YYYY") : "—",
    },
    {
      key: "actions",
      fixed: "right",
      render: (_, record) => (
        <TableActionButton
          icon={<TrashtIcon />}
          title="Delete"
          onClick={() => deleteStock(record.id, record.ticker)}
        />
      ),
    },
  ];

  const pagination = stocksPagination
    ? {
        current: stocksPagination.page,
        pageSize: stocksPagination.limit,
        total: stocksPagination.total,
        showSizeChanger: true,
      }
    : false;

  const handleTableChange = (paginationConfig: {
    current?: number;
    pageSize?: number;
  }) => {
    const { current = 1, pageSize = stocksQuery.limit ?? 10 } =
      paginationConfig;
    setStocksQuery((prev) => ({
      ...prev,
      page: current,
      limit: pageSize,
    }));
  };

  if (!user) {
    return <LockDisplay />;
  }

  if (is402Error) {
    return <LockDisplay status={402} />;
  }

  if (isPortfoliosLoading) {
    return <LoadingSpinner />;
  }

  if (isEmpty) {
    return <EmptyPortfolioState />;
  }

  return (
    <>
      <TopBlockPortfolios analyticsResponse={analyticsResponse} />
      <Divider />
      <Table
        bordered
        scroll={{ x: 1000 }}
        columns={columns}
        dataSource={stocks.map((stock) => ({ ...stock, key: stock.id }))}
        loading={isStocksLoading || isStocksFetching}
        pagination={
          pagination && {
            ...pagination,
            onChange: (page, pageSize) =>
              handleTableChange({ current: page, pageSize }),
          }
        }
      />
      <ChartsBlock
        analyticsResponse={analyticsResponse}
        isLoading={isAnalyticsLoading || isAnalyticsFetching}
      />
    </>
  );
};

export default function Portfolios() {
  return (
    <PortfoliosProvider>
      <PortfoliosContent />
    </PortfoliosProvider>
  );
}
