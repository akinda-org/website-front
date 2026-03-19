import { Avatar, Flex } from "antd";
import type { ColumnType } from "antd/es/table";
import React from "react";
import type { PortfolioStock } from "../../../api/services/portfolio.type";
import { TrashtIcon } from "../../../assets/icons";
import { Color } from "../../../assets/colors";
import Table from "../../components/CustomAntdComponents/Table";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import ChartsBlock from "./ChartsBlock";
import { EmptyPortfolioState } from "./components/EmptyPortfolioState";
import { PortfolioStats } from "./components/PortfolioStats";
import { PortfoliosProvider, usePortfoliosContext } from "./Portfolios.context";
import { TopBlockPortfolios } from "./TopBlockPortfolios";
import { LoadingSpinner } from "../../../router/router";
import { usePortfolioAnalytics } from "../../../api/services/portfolio.hooks";
import { useAuth } from "../../../api/auth/hooks";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { Link } from "react-router-dom";
import { Tag } from "../../components/Tag/Tag";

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
    selectedPortfolioId,
  } = usePortfoliosContext();
  const {
    data: analyticsResponse,
    isLoading: isAnalyticsLoading,
    isFetching: isAnalyticsFetching,
  } = usePortfolioAnalytics(selectedPortfolioId);

  const columns: ColumnType<PortfolioStock>[] = [
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      ellipsis: true,
      width: 240,
      render: (_company: string, record: PortfolioStock) => {
        const companyName = record.company || "-";
        const symbol = record.ticker || "-";
        const logoURL = (record as PortfolioStock & { logo_url?: string })
          .logoURL;

        return (
          <Flex align="center" gap={12}>
            <Avatar
              src={logoURL}
              style={{
                width: 40,
                minWidth: 40,
                height: 40,
                borderRadius: "50%",
                border: "1px solid rgba(0,0,0,0.08)",
              }}
            >
              {companyName.charAt(0)}
            </Avatar>
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: Color.text.secondary["700"],
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "155px",
                }}
              >
                {companyName}
              </div>
              <Link to={`/symbol/${symbol}`}>
                <span
                  style={{
                    fontSize: 12,
                    color: Color.brand.secondary,
                  }}
                >
                  {symbol}
                </span>
              </Link>
            </div>
          </Flex>
        );
      },
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      ellipsis: true,
      render: (sector: string) => <TextTableValue text={sector || "-"} />,
    },
    {
      dataIndex: "current_price",
      key: "price",
      title: "Price",
      render: (price: number) => {
        const displayText = price ? `$${price.toFixed(2)}` : "-";
        const color = getValueColor(price);
        return color ? (
          <span style={{ color, fontWeight: "500" }}>{displayText}</span>
        ) : (
          <TextTableValue text={displayText} />
        );
      },
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Value",
      dataIndex: "value",
      key: "value",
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
      title: "Target Price",
      dataIndex: "target_price",
      key: "target_price",
      render: (value: number | undefined) =>
        typeof value === "number" ? `$${value.toFixed(2)}` : "-",
    },
    {
      title: "Halal Status",
      dataIndex: "halal_status",
      key: "halal_status",
      render: (halal_status: string | undefined) => {
        if (!halal_status || halal_status === "-") {
          return <TextTableValue text="-" />;
        }
        const statusLower = halal_status.toLowerCase();
        const isHalal = statusLower === "halal";
        return (
          <Tag color={isHalal ? "#10B981" : "#EF4444"}>
            {halal_status.charAt(0).toUpperCase() + halal_status.slice(1)}
          </Tag>
        );
      },
    },
    {
      title: "Ranking",
      dataIndex: "ranking",
      key: "ranking",
      render: (ranking: string | number | undefined) => (
        <TextTableValue text={ranking ? String(ranking) : "-"} />
      ),
    },
    {
      key: "actions",
      fixed: "right",
      width: 65,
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
    : undefined;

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
      <TopBlockPortfolios />
      <PortfolioStats
        analyticsData={analyticsResponse?.data}
        isLoading={isAnalyticsLoading || isAnalyticsFetching}
      />
      <ChartsBlock
        analyticsResponse={analyticsResponse}
        isLoading={isAnalyticsLoading || isAnalyticsFetching}
      />
      <Table
        bordered
        scroll={{ x: 1000 }}
        columns={columns}
        dataSource={stocks.map((stock) => ({ ...stock, key: stock.id }))}
        loading={isStocksLoading || isStocksFetching}
        pagination={false}
      />
      {pagination && (
        <CustomPagination
          current={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={(page) => handleTableChange({ current: page })}
        />
      )}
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
