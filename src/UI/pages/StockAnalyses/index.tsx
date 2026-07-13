import { App, Avatar, Flex, Popconfirm, Spin } from "antd";
import type { ColumnType } from "antd/es/table";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../api/auth/hooks";
import {
  useDeleteStockAnalysis,
  useStockAnalyses,
} from "../../../api/services/stock-analysis.hooks";
import type {
  GetStockAnalysesResponse,
  StockAnalysis,
} from "../../../api/services/stock-analysis.type";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import { is402Error } from "../../../api/utils/error.utils";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { PathGenerators } from "../../../router/paths";
import { getStockLogoUrl } from "../../../utils/stockLogo";
import {
  buildReportDetailPath,
  getRequiredPlanNameForCategory,
  parseAccessDeniedCategory,
  type ReportAccessLocationState,
} from "../../../utils/stockAnalysisAccess";
import Table from "../../components/CustomAntdComponents/Table";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import styles from "./StockAnalyses.module.css";
import { StockAnalysesPageHeader } from "./StockAnalysesTableTitle";
import { StockAnalyticsEditModal } from "./components/StockAnalyticsEditModal/StockAnalyticsEditModal";
import {
  getStockAnalysisCategoryLabel,
  translateStockCategoryName,
} from "./stockCategoryLabel";
import { useTranslation } from "react-i18next";
import { usePageSEO } from "../../../components/SEO";

const getReportLinkState = (
  record: StockAnalysis,
  categories: { id: string; name: string }[] | undefined,
): ReportAccessLocationState => {
  const categoryId =
    record.category_id ??
    record.category?.id ??
    categories?.find((category) => category.id === record.category_id)?.id;
  const categoryName =
    record.category?.name ??
    categories?.find((category) => category.id === record.category_id)?.name;

  return {
    ticket: record.ticket,
    company: record.company,
    categoryName,
    categoryId,
  };
};

const getReportHref = (
  record: StockAnalysis,
  categories: { id: string; name: string }[] | undefined,
): string => {
  const state = getReportLinkState(record, categories);
  return buildReportDetailPath({
    reportId: record.report_id,
    analysisId: record.id,
    categoryId: state.categoryId,
    ticket: state.ticket,
    company: state.company,
  });
};

const PAGE_SIZE = 10;

const getSignalBadgeClass = (signal?: string): string => {
  if (!signal) return "";
  const s = signal.trim().toLowerCase();
  if (s === "strong-buy" || s === "strong buy") return styles.strongBuy;
  if (s === "buy") return styles.buy;
  if (s === "hold") return styles.hold;
  if (s === "sell") return styles.sell;
  if (s === "strong-sell" || s === "strong sell") return styles.strongSell;
  return "";
};

const formatSignalLabel = (signal: string): string =>
  signal.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const getResultBadgeClass = (result?: string): string => {
  if (!result) return styles.resultDefault;
  const r = result.toLowerCase().trim();
  if (r.startsWith("take")) return styles.resultTake;
  if (r === "hold") return styles.resultHold;
  if (r === "stoploss") return styles.resultStoploss;
  return styles.resultDefault;
};

interface SignalCellProps {
  signal?: string;
  date?: string;
}

const SignalCell: React.FC<SignalCellProps> = ({ signal, date }) => {
  if (!signal) {
    return <span style={{ color: "#717680" }}>--</span>;
  }

  return (
    <div className={styles.signalCell}>
      <div className={`${styles.signalBadge} ${getSignalBadgeClass(signal)}`}>
        {formatSignalLabel(signal)}
      </div>
      {date && (
        <span className={styles.signalDate}>
          {dayjs(date).format("DD.MM.YY")}
        </span>
      )}
    </div>
  );
};

interface ResultCellProps {
  result?: string;
}

const ResultCell: React.FC<ResultCellProps> = ({ result }) => {
  if (!result) {
    return <span style={{ color: "#717680" }}>--</span>;
  }

  return (
    <div className={`${styles.resultBadge} ${getResultBadgeClass(result)}`}>
      {result.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())}
    </div>
  );
};

interface CompanyCellProps {
  company: string;
  ticker: string;
}

const CompanyCell: React.FC<CompanyCellProps> = ({ company, ticker }) => {
  const initial = (company || ticker || "?").charAt(0).toUpperCase();

  return (
    <div className={styles.companyCell}>
      <Avatar
        src={ticker ? getStockLogoUrl(ticker) : undefined}
        style={{
          width: 40,
          minWidth: 40,
          height: 40,
          borderRadius: "50%",
          border: "1px solid rgba(0,0,0,0.08)",
          backgroundColor: "#f0ecfb",
          color: "#6941c6",
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        {initial}
      </Avatar>
      <div className={styles.companyInfo}>
        <span className={styles.companyName} title={company}>
          {company}
        </span>
        {ticker ? (
          <Link
            className={styles.tickerLink}
            to={PathGenerators.SYMBOL(ticker)}
          >
            <span className={styles.companyTicker}>{ticker}</span>
          </Link>
        ) : (
          <span className={styles.companyTicker}>{ticker}</span>
        )}
      </div>
    </div>
  );
};

interface PaginationProps {
  current: number;
  total: number;
  onPageChange: (page: number) => void;
}

const CustomPagination: React.FC<PaginationProps> = ({
  current,
  total,
  onPageChange,
}) => {
  const { t } = useTranslation();
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const pages = useMemo(() => {
    const result: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) result.push(i);
    } else {
      result.push(1);
      if (current > 3) result.push("ellipsis");
      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);
      for (let i = start; i <= end; i++) result.push(i);
      if (current < totalPages - 2) result.push("ellipsis");
      result.push(totalPages);
    }
    return result;
  }, [current, totalPages]);

  if (totalPages <= 0) return null;

  return (
    <div className={styles.paginationWrapper}>
      <div className={styles.paginationActions}>
        <div className={styles.paginationGroup}>
          <button
            type="button"
            className={`${styles.paginationBtn} ${styles.paginationBtnPrev}`}
            disabled={current === 1}
            onClick={() => onPageChange(current - 1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15.8334 10H4.16675M4.16675 10L10.0001 15.8333M4.16675 10L10.0001 4.16667"
                stroke="currentColor"
                strokeWidth="1.67"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t("pages.stockAnalyses.pagination.previous")}
          </button>

          {pages.map((page, idx) =>
            page === "ellipsis" ? (
              <button
                key={`ellipsis-${idx}`}
                type="button"
                className={styles.paginationBtn}
                disabled
              >
                ...
              </button>
            ) : (
              <button
                key={page}
                type="button"
                className={`${styles.paginationBtn} ${
                  current === page ? styles.paginationBtnActive : ""
                }`}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}

          <button
            type="button"
            className={`${styles.paginationBtn} ${styles.paginationBtnNext}`}
            disabled={current === totalPages}
            onClick={() => onPageChange(current + 1)}
          >
            {t("pages.stockAnalyses.pagination.next")}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4.16675 10H15.8334M15.8334 10L10.0001 4.16667M15.8334 10L10.0001 15.8333"
                stroke="currentColor"
                strokeWidth="1.67"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const ChevronDownIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 6L8 10L12 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface MobileCardProps {
  record: StockAnalysis;
  isExpanded: boolean;
  onToggle: () => void;
  categories?: { id: string; name: string }[];
}

const MobileCard: React.FC<MobileCardProps> = ({
  record,
  isExpanded,
  onToggle,
  categories,
}) => {
  const { t } = useTranslation();
  const initial = (record.company || record.ticket || "?")
    .charAt(0)
    .toUpperCase();

  return (
    <div className={styles.mobileCard}>
      <div className={styles.mobileCardHeader} onClick={onToggle}>
        <div className={styles.mobileCardCompany}>
          <Avatar
            src={record.ticket ? getStockLogoUrl(record.ticket) : undefined}
            size={36}
            style={{
              borderRadius: "50%",
              border: "1px solid rgba(0,0,0,0.08)",
              backgroundColor: "#f0ecfb",
              color: "#6941c6",
              fontSize: 14,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {initial}
          </Avatar>
          <div className={styles.mobileCardInfo}>
            <span className={styles.mobileCardName}>{record.company}</span>
            {record.ticket ? (
              <Link
                className={styles.tickerLink}
                to={PathGenerators.SYMBOL(record.ticket)}
                onClick={(e) => e.stopPropagation()}
              >
                <span className={styles.mobileCardTicker}>{record.ticket}</span>
              </Link>
            ) : (
              <span className={styles.mobileCardTicker}>{record.ticket}</span>
            )}
          </div>
        </div>
        <div className={styles.mobileCardSignal}>
          {record.signal ? (
            <span
              className={`${styles.mobileCardSignalBadge} ${getSignalBadgeClass(record.signal)}`}
            >
              {formatSignalLabel(record.signal)}
            </span>
          ) : (
            <span style={{ color: "#717680", fontSize: 12 }}>--</span>
          )}
          {record.data_analytic_created && (
            <span className={styles.mobileCardSignalDate}>
              {dayjs(record.data_analytic_created).format("DD.MM.YY")}
            </span>
          )}
        </div>
        <div
          className={`${styles.mobileCardChevron} ${isExpanded ? styles.mobileCardChevronOpen : ""}`}
        >
          <ChevronDownIcon />
        </div>
      </div>

      {isExpanded && (
        <div className={styles.mobileCardBody}>
          <div className={styles.mobileCardRow}>
            <div className={styles.mobileCardField}>
              <div className={styles.mobileCardLabel}>
                {t("pages.stockAnalyses.columns.sector")}
              </div>
              <div className={styles.mobileCardValue}>
                {record.sector || "-"}
              </div>
            </div>
            <div className={styles.mobileCardField}>
              <div className={styles.mobileCardLabel}>
                {t("pages.stockAnalyses.columns.category")}
              </div>
              <div className={styles.mobileCardValue}>
                {getStockAnalysisCategoryLabel(record, categories, t)}
              </div>
            </div>
          </div>
          <div className={styles.mobileCardRow}>
            <div className={styles.mobileCardField}>
              <div className={styles.mobileCardLabel}>
                {t("pages.stockAnalyses.columns.updated")}
              </div>
              <div className={styles.mobileCardUpdated}>
                {record.updated_result ? (
                  <>
                    <span
                      className={`${styles.mobileCardSignalBadge} ${getSignalBadgeClass(String(record.updated_result))}`}
                    >
                      {formatSignalLabel(String(record.updated_result))}
                    </span>
                    {record.data_analytic_updated && (
                      <span className={styles.mobileCardSignalDate}>
                        {dayjs(record.data_analytic_updated).format("DD.MM.YY")}
                      </span>
                    )}
                  </>
                ) : (
                  <span style={{ color: "#717680", fontSize: 14 }}>--</span>
                )}
              </div>
            </div>
            <div className={styles.mobileCardField}>
              <div className={styles.mobileCardLabel}>
                {t("pages.stockAnalyses.columns.result")}
              </div>
              {record.result ? (
                <ResultCell result={record.result} />
              ) : (
                <span style={{ color: "#717680", fontSize: 14 }}>--</span>
              )}
            </div>
          </div>
          {record.report_id && (
            <div className={styles.mobileCardReport}>
              <Link
                to={getReportHref(record, categories)}
                state={getReportLinkState(record, categories)}
                className={styles.reportLink}
              >
                {t("pages.stockAnalyses.report")}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface MobilePaginationProps {
  current: number;
  total: number;
  onPageChange: (page: number) => void;
}

const MobilePagination: React.FC<MobilePaginationProps> = ({
  current,
  total,
  onPageChange,
}) => {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  if (totalPages <= 0) return null;

  return (
    <div className={styles.mobilePagination}>
      <div className={styles.mobilePaginationArrows}>
        <button
          type="button"
          className={styles.mobilePaginationArrow}
          disabled={current === 1}
          onClick={() => onPageChange(current - 1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15.8334 10H4.16675M4.16675 10L10.0001 15.8333M4.16675 10L10.0001 4.16667"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          className={styles.mobilePaginationArrow}
          disabled={current === totalPages}
          onClick={() => onPageChange(current + 1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.16675 10H15.8334M15.8334 10L10.0001 4.16667M15.8334 10L10.0001 15.8333"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default function StockAnalyses() {
  usePageSEO("stockAnalyses");
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const isMobile = useIsMobile();

  const showDataMonipulationButtons = showDataMonipulationButtonsByRole(
    userRole || "",
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<StockAnalysis | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const [hasAutoSwitchedToBigStocks, setHasAutoSwitchedToBigStocks] =
    useState(false);

  const { data: categoriesResponse, isLoading: isCategoriesLoading } =
    useStockCategories();
  const { data: pricingPlans } = usePricingPlans();

  const bigStocksId =
    categoriesResponse?.data.find((c) => c.name === "Big Stocks")?.id ??
    categoriesResponse?.data?.[0]?.id;

  useEffect(() => {
    if (isCategoriesLoading) return;
    if (!bigStocksId) return;
    if (hasAutoSwitchedToBigStocks) return;
    if (selectedCategory === "all") {
      setHasAutoSwitchedToBigStocks(true);
      setSelectedCategory(bigStocksId);
    }
  }, [
    bigStocksId,
    hasAutoSwitchedToBigStocks,
    isCategoriesLoading,
    selectedCategory,
    setSelectedCategory,
  ]);

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses(
    {
      page: currentPage,
      limit: PAGE_SIZE,
      category_id: selectedCategory === "all" ? undefined : selectedCategory,
      from_stock_list_page: true,
    },
    {
      enabled:
        !!user &&
        !isCategoriesLoading &&
        (selectedCategory !== "all" ||
          hasAutoSwitchedToBigStocks ||
          !bigStocksId),
    },
  );

  const deleteStockAnalysisMutation = useDeleteStockAnalysis();

  const handleDeleteStockAnalysis = async (analysisId: string) => {
    try {
      await deleteStockAnalysisMutation.mutateAsync(analysisId);
      message.success(t("pages.stockAnalyses.deleteSuccess"));
    } catch (error) {
      message.error(t("pages.stockAnalyses.deleteError"));
      console.error("Delete stock analysis error:", error);
    }
  };

  const handleEditClick = (record: StockAnalysis) => {
    setSelectedAnalysis(record);
    setIsModalOpen(true);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setSelectedAnalysis(null);
  };

  const handleModalSave = () => {
    setIsModalOpen(false);
    setSelectedAnalysis(null);
  };

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const baseColumns: ColumnType<StockAnalysis>[] = useMemo(
    () => [
      {
        title: t("pages.stockAnalyses.columns.company"),
        dataIndex: "company",
        key: "company",
        width: 220,
        render: (_: string, record: StockAnalysis) => (
          <CompanyCell company={record.company} ticker={record.ticket} />
        ),
      },
      {
        title: t("pages.stockAnalyses.columns.sector"),
        dataIndex: "sector",
        key: "sector",
        ellipsis: true,
        render: (sector: string) => (
          <span style={{ color: "#535862" }}>{sector || "-"}</span>
        ),
      },
      {
        title: t("pages.stockAnalyses.columns.givenBy"),
        dataIndex: "given_by",
        key: "given_by",
        width: 120,
        render: (givenBy: string) => (
          <span style={{ color: "#535862" }}>{givenBy || "-"}</span>
        ),
      },
      {
        title: t("pages.stockAnalyses.columns.signal"),
        dataIndex: "signal",
        key: "signal",
        width: 128,
        className: "signalCol",
        render: (signal: string, record: StockAnalysis) => (
          <SignalCell signal={signal} date={record.data_analytic_created} />
        ),
      },
      {
        title: t("pages.stockAnalyses.columns.updated"),
        dataIndex: "updated_result",
        key: "updated_result",
        width: 128,
        className: "signalCol",
        render: (updatedResult: string, record: StockAnalysis) => (
          <SignalCell
            signal={updatedResult}
            date={record.data_analytic_updated}
          />
        ),
      },
      {
        title: t("pages.stockAnalyses.columns.result"),
        dataIndex: "result",
        key: "result",
        width: 110,
        align: "center",
        render: (result: string) => <ResultCell result={result} />,
      },
      {
        key: "report",
        width: 80,
        align: "right",
        render: (_: unknown, record: StockAnalysis) =>
          record.report_id ? (
            <Link
              to={getReportHref(record, categoriesResponse?.data)}
              state={getReportLinkState(record, categoriesResponse?.data)}
              className={styles.reportLink}
            >
              {t("pages.stockAnalyses.report")}
            </Link>
          ) : null,
      },
    ],
    [t, categoriesResponse?.data],
  );

  const editActionColumn: ColumnType<StockAnalysis> = useMemo(
    () => ({
      key: "actions-edit",
      width: 100,
      render: (_: unknown, record: StockAnalysis) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title={t("pages.stockAnalyses.deleteTitle")}
            description={t("pages.stockAnalyses.deleteDescription")}
            onConfirm={() => handleDeleteStockAnalysis(record.id)}
            okText={t("pages.stockAnalyses.yes")}
            cancelText={t("pages.stockAnalyses.no")}
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title={t("pages.stockAnalyses.delete")}
              disabled={deleteStockAnalysisMutation.isPending}
            />
          </Popconfirm>
          <TableActionButton
            icon={<EditIcon />}
            title={t("pages.stockAnalyses.edit")}
            onClick={() => handleEditClick(record)}
          />
        </Flex>
      ),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deleteStockAnalysisMutation.isPending, t],
  );

  const columns = showDataMonipulationButtons
    ? [...baseColumns, editActionColumn]
    : baseColumns;

  const lockedCategoryName = useMemo(() => {
    if (!error || !is402Error(error)) return null;
    if (selectedCategory !== "all") {
      const fromSelection = categoriesResponse?.data.find(
        (c) => c.id === selectedCategory,
      )?.name;
      if (fromSelection) return fromSelection;
    }
    return parseAccessDeniedCategory(error);
  }, [error, selectedCategory, categoriesResponse?.data]);

  const requiredPlanName = useMemo(
    () => getRequiredPlanNameForCategory(lockedCategoryName, pricingPlans),
    [lockedCategoryName, pricingPlans],
  );

  const categoryLockDisplay = useMemo(() => {
    if (!lockedCategoryName) {
      return <LockDisplay status={402} height="400px" />;
    }

    const categoryLabel = translateStockCategoryName(lockedCategoryName, t);
    const title = t("pages.lockDisplay.categoryAccessDeniedTitle", {
      category: categoryLabel,
    });
    const text = requiredPlanName
      ? t("pages.lockDisplay.categoryAccessDeniedWithPlan", {
          plan: requiredPlanName,
          category: categoryLabel,
        })
      : t("pages.lockDisplay.categoryAccessDenied", {
          category: categoryLabel,
        });

    return (
      <LockDisplay status={402} height="400px" title={title} text={text} />
    );
  }, [lockedCategoryName, requiredPlanName, t]);

  if (error && !is402Error(error)) {
    return (
      <div style={{ color: "var(--app-text)" }}>
        {t("pages.stockAnalyses.errorLoading", { message: error.message })}
      </div>
    );
  }

  const tableData =
    (stockAnalysesResponse as GetStockAnalysesResponse)?.data?.map(
      (analysis: StockAnalysis) => ({
        ...analysis,
        key: analysis.id,
      }),
    ) || [];

  const totalItems =
    (stockAnalysesResponse as GetStockAnalysesResponse)?.pagination?.total || 0;

  if (!user) {
    return (
      <LockDisplay demoUrl="https://www.youtube.com/watch?v=-6DxzY7d87A" />
    );
  }

  return (
    <>
      <StockAnalysesPageHeader
        last_updated={stockAnalysesResponse?.last_updated || ""}
      />

      {isMobile ? (
        <div className={styles.mobileList}>
          <div className={styles.mobileListHeader}>
            <span className={styles.mobileListHeaderLabel}>
              {t("pages.stockAnalyses.columns.company")}
            </span>
            <span className={styles.mobileListHeaderLabel}>
              {t("pages.stockAnalyses.columns.signal")}
            </span>
          </div>

          {isLoading ? (
            <div style={{ padding: 40, textAlign: "center" }}>
              <Spin />
            </div>
          ) : error && is402Error(error) ? (
            categoryLockDisplay
          ) : (
            tableData.map((record) => (
              <MobileCard
                key={record.id}
                record={record}
                categories={categoriesResponse?.data}
                isExpanded={expandedCardId === record.id}
                onToggle={() =>
                  setExpandedCardId(
                    expandedCardId === record.id ? null : record.id,
                  )
                }
              />
            ))
          )}

          {!isLoading && tableData.length > 0 && (
            <MobilePagination
              current={currentPage}
              total={totalItems}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <Table
            scroll={{ x: 900 }}
            columns={columns}
            dataSource={error && is402Error(error) ? [] : tableData}
            locale={{
              emptyText:
                error && is402Error(error) ? categoryLockDisplay : undefined,
            }}
            loading={isLoading}
            pagination={false}
            bordered={false}
            showHeader
          />

          {!isLoading && tableData.length > 0 && (
            <CustomPagination
              current={currentPage}
              total={totalItems}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}

      <StockAnalyticsEditModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onSave={handleModalSave}
        analysis={selectedAnalysis}
      />
    </>
  );
}
