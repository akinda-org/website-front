import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";

import { Color } from "../../../../../../../../assets/colors";
import { useAnalystRatingHistory } from "../../../../../../../../api/services/financial-integration.hooks";
import Table from "../../../../../../../components/CustomAntdComponents/Table";

interface RatingHistoryProps {
  symbol?: string;
  tabAccessToken?: string;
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
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    overflow: "hidden",
    padding: "24px 0",
    border: "1px solid var(--app-border)",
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
    color: "var(--app-text-heading)",
    margin: "0",
  },
  filtersContainer: {
    display: "flex",
    gap: "12px",
  },
  filterButton: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid var(--app-border)",
    backgroundColor: "var(--app-surface-muted)",
    color: "var(--app-text-heading)",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    transition: "border-color 0.2s ease",
    "&:hover": {
      borderColor: "var(--app-border)",
    },
  },
  analystName: {
    color: "var(--app-text-heading)",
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
    color: "var(--app-text-heading)",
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
    backgroundColor: "var(--app-surface-muted)",
    color: "var(--app-text-heading)",
    border: "1px solid var(--app-border)",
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
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  previousGrade: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  priceTarget: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  date: {
    color: "var(--app-text-heading)",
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
  tabAccessToken,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [symbol]);

  const { data, isLoading, isFetching, error } = useAnalystRatingHistory({
    symbol,
    page: currentPage - 1,
    limit: PAGE_SIZE,
    tabAccessToken,
  });

  const ratingHistoryResponse = data?.data ?? [];

  const tableData = useMemo<RatingHistoryTableItem[]>(
    () =>
      ratingHistoryResponse.map((item, index) => ({
        key: `${item.symbol}-${item.publishedDate}-${index}`,
        analyst:
          item.newsPublisher?.trim() ||
          item.gradingCompany?.trim() ||
          t("pages.topHalal.info.ratingHistory.unknown"),
        firm: item.gradingCompany || t("pages.topHalal.info.ratingHistory.unknown"),
        rating: item.newGrade || t("pages.topHalal.info.keyStats.na"),
        action: item.action || t("pages.topHalal.info.keyStats.na"),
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
      title: t("pages.topHalal.info.ratingHistory.analyst"),
        dataIndex: "analyst",
        key: "analyst",
        width: 200,
        sorter: (a, b) => a.analyst.localeCompare(b.analyst),
        render: (_: string, record) => (
          <div>
            <div className={classes.analystName}>{record.analyst}</div>
          </div>
        ),
      },
      {
        title: t("pages.topHalal.info.ratingHistory.firm"),
        dataIndex: "firm",
        key: "firm",
        width: 180,
        sorter: (a, b) => a.firm.localeCompare(b.firm),
        render: (text: string) => (
          <span className={classes.firmName}>{text}</span>
        ),
      },
      {
        title: t("pages.topHalal.info.ratingHistory.rating"),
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
        title: t("pages.topHalal.info.ratingHistory.action"),
        dataIndex: "action",
        key: "action",
        width: 140,
        sorter: (a, b) => a.action.localeCompare(b.action),
        render: (text: string) => (
          <span className={classes.action}>{text}</span>
        ),
      },
      {
        title: t("pages.topHalal.info.ratingHistory.previousGrade"),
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
        title: t("pages.topHalal.info.ratingHistory.priceWhenPosted"),
        dataIndex: "priceWhenPosted",
        key: "priceWhenPosted",
        width: 180,
        sorter: (a, b) => (a.priceWhenPosted ?? 0) - (b.priceWhenPosted ?? 0),
        render: (value: number | undefined) => (
          <span className={classes.priceTarget}>{formatPrice(value)}</span>
        ),
      },
      {
        title: t("pages.topHalal.info.ratingHistory.date"),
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
      formatDate,
      formatPrice,
      t,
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
          t("pages.topHalal.info.ratingHistory.pageOf", {
            page: Math.ceil(range[0] / PAGE_SIZE),
            totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
          }),
        onChange: handlePaginationChange,
      }
    : false;

  const tableLocale = useMemo(
    () => ({
      emptyText: error
        ? t("pages.topHalal.info.ratingHistory.errorLoading", {
            message: error.message,
          })
        : t("pages.topHalal.info.ratingHistory.noData"),
    }),
    [error, t]
  );

  const isTableLoading = isLoading || isFetching;

  return (
    <div className={classes.container}>
      <Table
        title={() => (
          <div className={classes.header}>
            <h3 className={classes.title}>{t("pages.topHalal.info.ratingHistory.title")}</h3>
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
          {t("pages.topHalal.info.ratingHistory.unableRefresh", {
            message: error.message,
          })}
        </div>
      ) : null}
    </div>
  );
};
