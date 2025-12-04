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
import { LoadingSpinner } from "../../../router/router";
import { usePortfolioAnalytics } from "../../../api/services/portfolio.hooks";
import { useAuth } from "../../../api/auth/hooks";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { Link } from "react-router-dom";

const PortfoliosContent: React.FC = () => {
  const { user } = useAuth();
  const {
    isEmpty,
    stocks,
    stocksPagination,
    stocksQuery,
    setStocksQuery,
    isStocksLoading,
    deleteStock,
    isLoading: isPortfoliosLoading,
  } = usePortfoliosContext();

  const { selectedPortfolioId } = usePortfoliosContext();
  const { data: analyticsResponse, isLoading } =
    usePortfolioAnalytics(selectedPortfolioId);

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
      render: (value: number) => `${value?.toFixed(2)}%`,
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
    },
    {
      title: "Added",
      dataIndex: "added_at",
      key: "added_at",
      render: (value: string) =>
        value ? dayjs(value).format("YYYY-MM-DD") : "—",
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
        loading={isStocksLoading}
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
        isLoading={isLoading}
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
