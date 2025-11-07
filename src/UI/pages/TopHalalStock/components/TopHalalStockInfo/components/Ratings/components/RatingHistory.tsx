import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { DownOutlined, StarFilled } from "@ant-design/icons";
import { createUseStyles } from "react-jss";

import { Color } from "../../../../../../../../assets/colors";
import { useAnalystRatingHistory } from "../../../../../../../../api/services/financial-integration.hooks";
import Table from "../../../../../../../components/CustomAntdComponents/Table";

interface RatingHistoryProps {
  symbol?: string;
}

interface RatingHistoryTableItem {
  key: string;
  analyst: string;
  firm: string;
  rating: string;
  action: string;
  previousGrade?: string;
  priceWhenPosted?: number;
  publishedDate: string;
  starRating: number;
}

type RatingVariant =
  | "strongBuy"
  | "buy"
  | "hold"
  | "sell"
  | "strongSell"
  | "neutral";

const PAGE_SIZE = 10;

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    overflow: "hidden",
    padding: "24px 0",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0",
  },
  filtersContainer: {
    display: "flex",
    gap: "12px",
  },
  filterButton: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
    color: "#6B7280",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    transition: "border-color 0.2s ease",
    "&:hover": {
      borderColor: Color.border.primary,
    },
  },
  analystName: {
    color: "#181d27",
    fontWeight: "500",
    marginBottom: "4px",
  },
  starRating: {
    display: "flex",
    alignItems: "center",
    gap: "2px",
  },
  star: {
    color: "#FCD34D",
    fontSize: "14px",
  },
  firmName: {
    color: "#6B7280",
    fontWeight: "500",
  },
  ratingTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
    whiteSpace: "nowrap",
  },
  strongBuy: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
  },
  buy: {
    backgroundColor: "#F0FDF4",
    color: "#10B981",
  },
  hold: {
    backgroundColor: "#FFFBEB",
    color: "#D97706",
  },
  sell: {
    backgroundColor: "#FFF7ED",
    color: "#EA580C",
  },
  strongSell: {
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
  },
  neutral: {
    backgroundColor: "#F4F5F7",
    color: Color.text.secondary[700],
  },
  ratingDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    display: "inline-block",
  },
  ratingDotStrongBuy: {
    backgroundColor: "#2563EB",
  },
  ratingDotBuy: {
    backgroundColor: "#10B981",
  },
  ratingDotHold: {
    backgroundColor: "#D97706",
  },
  ratingDotSell: {
    backgroundColor: "#EA580C",
  },
  ratingDotStrongSell: {
    backgroundColor: "#DC2626",
  },
  ratingDotNeutral: {
    backgroundColor: Color.text.quaternary[500],
  },
  action: {
    color: "#6B7280",
    fontWeight: "500",
  },
  previousGrade: {
    color: "#6B7280",
    fontWeight: "500",
  },
  priceTarget: {
    color: "#181d27",
    fontWeight: "500",
  },
  date: {
    color: "#6B7280",
    fontWeight: "500",
  },
  errorMessage: {
    padding: "0 24px 16px",
    color: "#DC2626",
    fontSize: "14px",
    fontWeight: 500,
  },
});

const mapRatingToVariant = (rating: string): RatingVariant => {
  switch (rating?.toLowerCase()) {
    case "strong buy":
      return "strongBuy";
    case "buy":
      return "buy";
    case "hold":
      return "hold";
    case "sell":
      return "sell";
    case "strong sell":
      return "strongSell";
    default:
      return "neutral";
  }
};

const mapRatingToStarValue = (rating: string): number => {
  switch (rating?.toLowerCase()) {
    case "strong buy":
      return 5;
    case "buy":
      return 4;
    case "hold":
      return 3;
    case "sell":
      return 2;
    case "strong sell":
      return 1;
    default:
      return 0;
  }
};

export const RatingHistory: React.FC<RatingHistoryProps> = ({
  symbol = "AMZN",
}) => {
  const classes = useStyles();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [symbol]);

  const { data, isLoading, isFetching, error } = useAnalystRatingHistory(
    {
      symbol,
      page: currentPage - 1,
      limit: PAGE_SIZE,
    },
    {
      enabled: Boolean(symbol),
    }
  );

  const ratingHistoryResponse = data?.data ?? [];

  const tableData = useMemo<RatingHistoryTableItem[]>(
    () =>
      ratingHistoryResponse.map((item, index) => ({
        key: `${item.symbol}-${item.publishedDate}-${index}`,
        analyst:
          item.newsPublisher?.trim() ||
          item.gradingCompany?.trim() ||
          "Unknown",
        firm: item.gradingCompany || "Unknown",
        rating: item.newGrade || "N/A",
        action: item.action || "N/A",
        previousGrade: item.previousGrade,
        priceWhenPosted: item.priceWhenPosted,
        publishedDate: item.publishedDate,
        starRating: mapRatingToStarValue(item.newGrade),
      })),
    [ratingHistoryResponse]
  );

  useEffect(() => {
    if (!isFetching && tableData.length === 0 && currentPage > 1) {
      setCurrentPage((prev) => Math.max(1, prev - 1));
    }
  }, [currentPage, isFetching, tableData.length]);

  const ratingTagClassMap: Record<RatingVariant, string> = useMemo(
    () => ({
      strongBuy: classes.strongBuy,
      buy: classes.buy,
      hold: classes.hold,
      sell: classes.sell,
      strongSell: classes.strongSell,
      neutral: classes.neutral,
    }),
    [
      classes.buy,
      classes.hold,
      classes.neutral,
      classes.sell,
      classes.strongBuy,
      classes.strongSell,
    ]
  );

  const ratingDotClassMap: Record<RatingVariant, string> = useMemo(
    () => ({
      strongBuy: classes.ratingDotStrongBuy,
      buy: classes.ratingDotBuy,
      hold: classes.ratingDotHold,
      sell: classes.ratingDotSell,
      strongSell: classes.ratingDotStrongSell,
      neutral: classes.ratingDotNeutral,
    }),
    [
      classes.ratingDotBuy,
      classes.ratingDotHold,
      classes.ratingDotNeutral,
      classes.ratingDotSell,
      classes.ratingDotStrongBuy,
      classes.ratingDotStrongSell,
    ]
  );

  const getRatingStyle = useCallback(
    (rating: string) => {
      const variant = mapRatingToVariant(rating);
      return `${classes.ratingTag} ${ratingTagClassMap[variant]}`;
    },
    [classes.ratingTag, ratingTagClassMap]
  );

  const getRatingDotClass = useCallback(
    (rating: string) => {
      const variant = mapRatingToVariant(rating);
      return `${classes.ratingDot} ${ratingDotClassMap[variant]}`;
    },
    [classes.ratingDot, ratingDotClassMap]
  );

  const renderStars = useCallback(
    (ratingValue: number) => {
      if (ratingValue <= 0) {
        return null;
      }

      const stars: React.ReactElement[] = [];
      for (let i = 0; i < ratingValue; i += 1) {
        stars.push(<StarFilled key={i} className={classes.star} />);
      }

      return <div className={classes.starRating}>{stars}</div>;
    },
    [classes.star, classes.starRating]
  );

  const formatPrice = useCallback((price?: number) => {
    if (price === null || price === undefined || Number.isNaN(price)) {
      return "—";
    }

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(price);
  }, []);

  const formatDate = useCallback((value: string) => {
    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
      return value || "—";
    }

    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(parsedDate);
  }, []);

  const columns = useMemo<ColumnsType<RatingHistoryTableItem>>(
    () => [
      {
        title: "Analyst",
        dataIndex: "analyst",
        key: "analyst",
        width: 200,
        sorter: (a, b) => a.analyst.localeCompare(b.analyst),
        render: (_: string, record) => (
          <div>
            <div className={classes.analystName}>{record.analyst}</div>
            {renderStars(record.starRating)}
          </div>
        ),
      },
      {
        title: "Firm",
        dataIndex: "firm",
        key: "firm",
        width: 180,
        sorter: (a, b) => a.firm.localeCompare(b.firm),
        render: (text: string) => (
          <span className={classes.firmName}>{text}</span>
        ),
      },
      {
        title: "Rating",
        dataIndex: "rating",
        key: "rating",
        width: 160,
        sorter: (a, b) => a.rating.localeCompare(b.rating),
        render: (text: string) => (
          <span className={getRatingStyle(text)}>
            <span className={getRatingDotClass(text)} />
            {text}
          </span>
        ),
      },
      {
        title: "Action",
        dataIndex: "action",
        key: "action",
        width: 140,
        sorter: (a, b) => a.action.localeCompare(b.action),
        render: (text: string) => (
          <span className={classes.action}>{text}</span>
        ),
      },
      {
        title: "Previous Grade",
        dataIndex: "previousGrade",
        key: "previousGrade",
        width: 160,
        sorter: (a, b) =>
          (a.previousGrade || "").localeCompare(b.previousGrade || ""),
        render: (text?: string) => (
          <span className={classes.previousGrade}>
            {text && text.trim().length > 0 ? text : "—"}
          </span>
        ),
      },
      {
        title: "Price When Posted",
        dataIndex: "priceWhenPosted",
        key: "priceWhenPosted",
        width: 180,
        sorter: (a, b) => (a.priceWhenPosted ?? 0) - (b.priceWhenPosted ?? 0),
        render: (value: number | undefined) => (
          <span className={classes.priceTarget}>{formatPrice(value)}</span>
        ),
      },
      {
        title: "Date",
        dataIndex: "publishedDate",
        key: "publishedDate",
        width: 160,
        sorter: (a, b) =>
          new Date(a.publishedDate).getTime() -
          new Date(b.publishedDate).getTime(),
        render: (text: string) => (
          <span className={classes.date}>{formatDate(text)}</span>
        ),
      },
    ],
    [
      classes.action,
      classes.analystName,
      classes.date,
      classes.firmName,
      classes.previousGrade,
      classes.priceTarget,
      getRatingDotClass,
      getRatingStyle,
      renderStars,
      formatDate,
      formatPrice,
    ]
  );

  const handlePaginationChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const hasData = tableData.length > 0;
  const totalItems = hasData
    ? ratingHistoryResponse.length === PAGE_SIZE
      ? currentPage * PAGE_SIZE + PAGE_SIZE
      : (currentPage - 1) * PAGE_SIZE + ratingHistoryResponse.length
    : 0;

  const pagination: TablePaginationConfig | false = hasData
    ? {
        current: currentPage,
        pageSize: PAGE_SIZE,
        total: Math.max(totalItems, tableData.length),
        showSizeChanger: false,
        showQuickJumper: false,
        showTotal: (total, range) =>
          `Page ${Math.ceil(range[0] / PAGE_SIZE)} of ${Math.max(
            1,
            Math.ceil(total / PAGE_SIZE)
          )}`,
        onChange: handlePaginationChange,
      }
    : false;

  const tableLocale = useMemo(
    () => ({
      emptyText: error
        ? `Error loading rating history: ${error.message}`
        : "No rating history available",
    }),
    [error]
  );

  const isTableLoading = isLoading || isFetching;

  return (
    <div className={classes.container}>
      <Table
        title={() => (
          <div className={classes.header}>
            <h3 className={classes.title}>Rating History</h3>

            <div className={classes.filtersContainer}>
              <button className={classes.filterButton}>
                Columns <DownOutlined />
              </button>
              <button className={classes.filterButton}>
                Analyst Performance <DownOutlined />
              </button>
              <button className={classes.filterButton}>
                Rating <DownOutlined />
              </button>
              <button className={classes.filterButton}>
                Upside <DownOutlined />
              </button>
              <button className={classes.filterButton}>
                Action <DownOutlined />
              </button>
            </div>
          </div>
        )}
        columns={columns}
        dataSource={tableData}
        loading={isTableLoading}
        pagination={pagination}
        bordered
        scroll={{ x: 1000 }}
        size="middle"
        rowKey="key"
        locale={tableLocale}
      />
      {!isTableLoading && error ? (
        <div className={classes.errorMessage}>
          Unable to refresh rating history: {error.message}
        </div>
      ) : null}
    </div>
  );
};
