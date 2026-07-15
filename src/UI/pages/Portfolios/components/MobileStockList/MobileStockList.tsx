import type { TFunction } from "i18next";
import React, { useState } from "react";
import { Avatar } from "antd";
import {
  DownOutlined,
  UpOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { PortfolioStock } from "../../../../../api/services/portfolio.type";
import { Tag } from "../../../../components/Tag/Tag";
import { getSignalTagColor } from "../../../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { resolveStockLogoUrl } from "../../../../../utils/stockLogo";
import styles from "./MobileStockList.module.css";

interface MobileStockListProps {
  stocks: PortfolioStock[];
  isLoading?: boolean;
  showActions?: boolean;
  onDeleteStock?: (stockId: string, ticker?: string) => void | Promise<void>;
  pagination?: {
    current: number;
    total: number;
    pageSize: number;
  };
  onPageChange?: (page: number) => void;
}

const getHalalBadgeColor = (status: string): string => {
  const lower = status.toLowerCase().trim().replace(/-/g, "_");
  if (lower === "halal") return "#17b26a";
  if (lower === "not_halal" || lower === "not halal") return "#f04438";
  if (lower === "doubtful") return "#F79009";
  return "#98A2B3";
};

const formatSharePrice = (stock: PortfolioStock): string => {
  const raw = stock.current_price;
  const num = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(num) ? `$${num.toFixed(2)}` : "-";
};

const halalBadgeLabel = (status: string, t: TFunction): string => {
  const lower = status.toLowerCase().trim().replace(/-/g, "_");
  if (lower === "halal") return String(t("pages.portfolios.halalStatus.halal"));
  if (lower === "not_halal" || lower === "not halal")
    return String(t("pages.portfolios.halalStatus.notHalal"));
  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const MobileStockList: React.FC<MobileStockListProps> = ({
  stocks,
  isLoading,
  showActions = true,
  onDeleteStock,
  pagination,
  onPageChange,
}) => {
  const { t } = useTranslation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (stockId: string) => {
    setExpandedId((prev) => (prev === stockId ? null : stockId));
  };

  if (isLoading) {
    return (
      <div className={styles.table}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  const totalPages = pagination
    ? Math.ceil(pagination.total / pagination.pageSize)
    : 0;

  return (
    <div className={styles.table}>
      <div className={styles.headerRow}>
        <div className={styles.headerCellCompany}>Company</div>
        <div className={styles.headerCellValue}>Value/Change</div>
        <div className={styles.headerCellAction} />
      </div>

      {stocks.map((stock) => {
        const isExpanded = expandedId === stock.id;
        const changeValue = stock.change ?? 0;
        const changeText = `${changeValue >= 0 ? "+" : ""}${changeValue.toFixed(2)}%`;
        const akindaScore =
          "akinda_score" in stock ? stock.akinda_score : undefined;
        const rankingValue = akindaScore
          ? String(akindaScore)
          : stock.ranking
            ? String(stock.ranking)
            : "-";
        const logoURL = resolveStockLogoUrl(stock.logoURL, stock.ticker);

        return (
          <div
            key={stock.id}
            className={`${styles.stockRow} ${isExpanded ? styles.stockRowExpanded : ""}`}
          >
            <div
              className={`${styles.stockRowMain} ${isExpanded ? styles.stockRowExpandedBg : ""}`}
              onClick={() => toggleExpand(stock.id)}
            >
              <div className={styles.companyCell}>
                {logoURL ? (
                  <Avatar
                    src={logoURL}
                    size={40}
                    className={styles.avatar}
                  />
                ) : (
                  <div className={styles.avatarFallback}>
                    {(stock.company || stock.ticker || "?").charAt(0)}
                  </div>
                )}
                <div className={styles.companyInfo}>
                  <span className={styles.companyName} title={stock.company}>
                    {stock.company || "-"}
                  </span>
                  <Link
                    to={`/symbol/${stock.ticker}`}
                    className={styles.companyTicker}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {stock.ticker || "-"}
                  </Link>
                </div>
              </div>
              <div className={styles.valueCell}>
                <span className={styles.valueAmount}>
                  {stock.value ? `${stock.value.toFixed(2)}$` : "-"}
                </span>
                <span
                  className={
                    changeValue >= 0
                      ? styles.changePositive
                      : styles.changeNegative
                  }
                >
                  {changeText}
                </span>
              </div>
              <div className={styles.expandCell}>
                <button
                  type="button"
                  className={styles.expandButton}
                  aria-label={
                    isExpanded ? "Collapse details" : "Expand details"
                  }
                >
                  {isExpanded ? (
                    <UpOutlined style={{ fontSize: 10 }} />
                  ) : (
                    <DownOutlined style={{ fontSize: 10 }} />
                  )}
                </button>
              </div>
            </div>

            {isExpanded && (
              <>
                <div className={styles.expandedContent}>
                  <div className={styles.detailsRow}>
                    <div className={styles.detailMetric}>
                      <span className={styles.detailLabel}>
                        {t("pages.portfolios.columns.price")}
                      </span>
                      <span className={styles.detailValue}>
                        {formatSharePrice(stock)}
                      </span>
                    </div>
                    <div className={styles.detailMetric}>
                      <span className={styles.detailLabel}>
                        {t("pages.portfolios.columns.quantity")}
                      </span>
                      <span className={styles.detailValue}>
                        {stock.quantity ?? "-"}
                      </span>
                    </div>
                    <div className={styles.detailMetric}>
                      <span className={styles.detailLabel}>
                        {t("pages.portfolios.columns.targetPrice")}
                      </span>
                      {stock.analyst_rating &&
                      stock.analyst_rating.trim() !== "" &&
                      stock.analyst_rating !== "-" ? (
                        <Tag
                          color={getSignalTagColor(stock.analyst_rating)}
                          style={{ marginInlineEnd: 0 }}
                        >
                          {stock.analyst_rating}
                        </Tag>
                      ) : (
                        <span className={styles.detailValue}>-</span>
                      )}
                    </div>
                  </div>

                  <div className={styles.statusRow}>
                    <div className={styles.statusCell}>
                      {stock.halal_status && stock.halal_status !== "-" ? (
                        <span
                          className={styles.halalBadge}
                          style={{
                            backgroundColor: getHalalBadgeColor(
                              stock.halal_status,
                            ),
                            borderColor: getHalalBadgeColor(stock.halal_status),
                          }}
                        >
                          {halalBadgeLabel(stock.halal_status, t)}
                        </span>
                      ) : (
                        <span className={styles.rankingText}>-</span>
                      )}
                    </div>
                    <div className={styles.statusCell}>
                      <span className={styles.rankingText}>
                        Ranking: {rankingValue}/10
                      </span>
                    </div>
                  </div>
                </div>

                {showActions && onDeleteStock && (
                  <div className={styles.deleteRow}>
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => onDeleteStock(stock.id, stock.ticker)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}

      {pagination && totalPages > 0 && (
        <div className={styles.paginationRow}>
          <span className={styles.paginationInfo}>
            {pagination.pageSize} rows
          </span>
          <div className={styles.paginationButtons}>
            <button
              type="button"
              className={styles.paginationButton}
              disabled={pagination.current <= 1}
              onClick={() => onPageChange?.(pagination.current - 1)}
              aria-label="Previous page"
            >
              <LeftOutlined style={{ fontSize: 12 }} />
            </button>
            <button
              type="button"
              className={styles.paginationButton}
              disabled={pagination.current >= totalPages}
              onClick={() => onPageChange?.(pagination.current + 1)}
              aria-label="Next page"
            >
              <RightOutlined style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
