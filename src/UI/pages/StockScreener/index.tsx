import { Alert, App } from "antd";
import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageSEO } from "../../../components/SEO";
import { getStockScreenerAuthToken } from "../../../api/services/stock-screener.auth";
import { getApiErrorMessage } from "../../../api/utils/error.utils";
import {
  useFeaturedScreenerDefault,
  useStockScreener,
} from "../../../api/services/stock-screener.hooks";
import type {
  ScreenerFilterTab,
  ScreenerViewTab,
  StockScreenerRow,
} from "../../../api/services/stock-screener.type";
import Table from "../../components/CustomAntdComponents/Table";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import { hasClientOnlyFilters } from "./applyScreenerClientFilters";
import { EMPTY_FILTERS, type ScreenerFilterValues } from "./screenerFilterFields";
import { StockScreenerFilters } from "./StockScreenerFilters";
import { StockScreenerSeoContent } from "./StockScreenerSeoContent";
import { getScreenerColumns, getScreenerTableScrollX } from "./screenerColumns";
import {
  deriveScreenerTotalPages,
  filtersToQuery,
  normalizeScreenerUIPagination,
  SCREENER_PAGE_SIZE,
} from "./screenerQuery";
import {
  countAppliedFiltersByTab,
  hasActiveScreenerFilters,
  usesDefaultFeaturedView,
} from "./screenerFilterUtils";
import {
  buildScreenerShareUrl,
  copyTextToClipboard,
  parseScreenerSearchParams,
  sanitizeFiltersFromUrl,
} from "./screenerUrlState";
import { sliceFilteredDatasetPage } from "./fetchFilteredScreenerDataset";
import {
  getFilteredPagination,
  useFilteredScreenerDataset,
} from "./useStockScreenerFiltered";
import {
  clearScreenerSessionState,
  loadScreenerSessionState,
  saveScreenerSessionState,
} from "./screenerSessionState";
import styles from "./stockScreener.module.css";

const VIEW_TABS: ScreenerViewTab[] = [
  "core",
  "valuation",
  "profitability",
  "growth",
  "performance",
  "technical",
  "dividends",
];

const getInitialUrlState = () => {
  if (typeof window === "undefined") return null;
  return parseScreenerSearchParams(new URLSearchParams(window.location.search));
};

export default function StockScreener() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const p = "pages.stockScreener.";

  usePageSEO("stockScreener");

  const [filterTab, setFilterTab] = useState<ScreenerFilterTab>(() => {
    const url = getInitialUrlState();
    const session = loadScreenerSessionState();
    return url?.filterTab ?? session?.filterTab ?? "descriptive";
  });
  const [viewTab, setViewTab] = useState<ScreenerViewTab>("core");
  const [draftFilters, setDraftFilters] = useState<ScreenerFilterValues>(() => {
    const url = getInitialUrlState();
    const session = loadScreenerSessionState();
    if (url) return sanitizeFiltersFromUrl(url.filters);
    return session?.draftFilters ?? EMPTY_FILTERS;
  });
  const [appliedFilters, setAppliedFilters] = useState<ScreenerFilterValues>(
    () => {
      const url = getInitialUrlState();
      const session = loadScreenerSessionState();
      if (url) return sanitizeFiltersFromUrl(url.filters);
      return session?.appliedFilters ?? EMPTY_FILTERS;
    },
  );
  const [page, setPage] = useState(() => {
    const url = getInitialUrlState();
    const session = loadScreenerSessionState();
    return url?.page ?? session?.page ?? 1;
  });
  useEffect(() => {
    saveScreenerSessionState({
      filterTab,
      appliedFilters,
      draftFilters,
      page,
    });
  }, [filterTab, appliedFilters, draftFilters, page]);

  const isFeaturedDefault = usesDefaultFeaturedView(appliedFilters);
  const hasActiveFilters = hasActiveScreenerFilters(appliedFilters);
  const showFeaturedPage1 = isFeaturedDefault && page === 1;
  const useClientPagination =
    hasActiveFilters && hasClientOnlyFilters(appliedFilters);
  const useServerPagination = hasActiveFilters && !useClientPagination;

  const appliedCountByTab = useMemo(
    () => countAppliedFiltersByTab(appliedFilters),
    [appliedFilters],
  );

  const serverQuery = useMemo(
    () => filtersToQuery(appliedFilters, page, SCREENER_PAGE_SIZE),
    [appliedFilters, page],
  );

  const featuredQuery = useFeaturedScreenerDefault({
    enabled: showFeaturedPage1,
  });

  /** Full screener list for default view page 2+ and pagination totals on page 1. */
  const defaultMetaQuery = useStockScreener(
    filtersToQuery(EMPTY_FILTERS, 1, SCREENER_PAGE_SIZE),
    { enabled: isFeaturedDefault },
  );

  const defaultListQuery = useStockScreener(
    filtersToQuery(EMPTY_FILTERS, page, SCREENER_PAGE_SIZE),
    { enabled: isFeaturedDefault && page > 1 },
  );

  const screenerQuery = useStockScreener(serverQuery, {
    enabled: useServerPagination,
  });

  const filteredDatasetQuery = useFilteredScreenerDataset(
    appliedFilters,
    page,
    useClientPagination,
  );

  const error =
    featuredQuery.error ??
    defaultMetaQuery.error ??
    defaultListQuery.error ??
    screenerQuery.error ??
    filteredDatasetQuery.error;

  const refetch = () => {
    if (isFeaturedDefault) {
      return Promise.all([
        featuredQuery.refetch(),
        defaultMetaQuery.refetch(),
        defaultListQuery.refetch(),
      ]);
    }
    if (useClientPagination) return filteredDatasetQuery.refetch();
    return screenerQuery.refetch();
  };

  const filterOptions = isFeaturedDefault
    ? featuredQuery.data?.filterOptions ?? defaultMetaQuery.data?.filterOptions
    : useClientPagination
      ? filteredDatasetQuery.data?.filterOptions
      : screenerQuery.data?.filterOptions;

  const filteredRows = filteredDatasetQuery.data?.rows ?? [];
  const filteredScanComplete = filteredDatasetQuery.isComplete;
  const matchedCount = filteredDatasetQuery.matchedCount ?? 0;
  const matchCountStatus = filteredDatasetQuery.countStatus;

  const clientTablePage = useMemo(() => {
    if (!useClientPagination || !filteredDatasetQuery.data) return page;
    if (filteredScanComplete) return page;
    return Math.min(
      page,
      Math.max(1, deriveScreenerTotalPages(filteredRows.length)),
    );
  }, [
    useClientPagination,
    filteredDatasetQuery.data,
    filteredScanComplete,
    filteredRows.length,
    page,
  ]);

  const tableRows = useMemo(() => {
    if (showFeaturedPage1) return featuredQuery.data?.data ?? [];
    if (isFeaturedDefault) return defaultListQuery.data?.data ?? [];
    if (useClientPagination) {
      const rows = filteredDatasetQuery.data?.rows ?? [];
      return sliceFilteredDatasetPage(rows, clientTablePage, SCREENER_PAGE_SIZE);
    }
    return screenerQuery.data?.data ?? [];
  }, [
    showFeaturedPage1,
    isFeaturedDefault,
    useClientPagination,
    featuredQuery.data?.data,
    defaultListQuery.data?.data,
    filteredDatasetQuery.data,
    filteredDatasetQuery.matchedCount,
    screenerQuery.data?.data,
    clientTablePage,
  ]);

  const pagination = useMemo(() => {
    if (isFeaturedDefault) {
      const meta = defaultMetaQuery.data?.pagination;
      if (!meta) return undefined;
      return normalizeScreenerUIPagination({ ...meta, page }, page);
    }

    if (useClientPagination) {
      if (!filteredDatasetQuery.data) {
        return normalizeScreenerUIPagination({
          page: 1,
          limit: SCREENER_PAGE_SIZE,
          total: 0,
          total_pages: 1,
        });
      }

      return normalizeScreenerUIPagination(
        getFilteredPagination(filteredRows, clientTablePage, matchedCount),
        clientTablePage,
      );
    }

    if (useServerPagination && screenerQuery.data?.pagination) {
      const api = screenerQuery.data.pagination;
      return normalizeScreenerUIPagination({ ...api, page }, page);
    }

    return undefined;
  }, [
    isFeaturedDefault,
    useClientPagination,
    useServerPagination,
    defaultMetaQuery.data?.pagination,
    filteredDatasetQuery.data,
    filteredRows,
    filteredScanComplete,
    matchedCount,
    clientTablePage,
    screenerQuery.data?.pagination,
    page,
  ]);

  useEffect(() => {
    if (!pagination) return;
    if (page > pagination.total_pages) {
      setPage(pagination.total_pages);
    }
  }, [page, pagination?.total_pages]);

  const tableLoading = showFeaturedPage1
    ? featuredQuery.isLoading
    : isFeaturedDefault
      ? defaultListQuery.isLoading
      : useClientPagination
        ? filteredDatasetQuery.isLoading
        : screenerQuery.isLoading;

  const filtersApplying = isFeaturedDefault
    ? featuredQuery.isFetching ||
      defaultMetaQuery.isFetching ||
      defaultListQuery.isFetching
    : useClientPagination
      ? filteredDatasetQuery.isLoading
      : screenerQuery.isFetching;

  const tablePageForColumns =
    useClientPagination && filteredDatasetQuery.data
      ? clientTablePage
      : page;

  const columns = useMemo(
    () =>
      getScreenerColumns(t, viewTab, tablePageForColumns, SCREENER_PAGE_SIZE),
    [t, viewTab, tablePageForColumns],
  );

  const tableScrollX = useMemo(
    () => getScreenerTableScrollX(columns),
    [columns],
  );

  const handleApply = useCallback(() => {
    setAppliedFilters(draftFilters);
    setPage(1);
  }, [draftFilters]);

  const handleClear = useCallback(() => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setPage(1);
    clearScreenerSessionState();
  }, []);

  const handleShare = useCallback(async () => {
    try {
      const url = buildScreenerShareUrl(appliedFilters, filterTab, page);
      await copyTextToClipboard(url);
      message.success(t(`${p}filters.shareCopied`));
    } catch {
      message.error(t(`${p}filters.shareFailed`));
    }
  }, [appliedFilters, filterTab, message, page, p, t]);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(Math.max(1, nextPage));
  }, []);

  const errorMessage = error
    ? getApiErrorMessage(error, t(`${p}errors.loadFailed`))
    : null;

  const forbidden =
    error &&
    axios.isAxiosError(error) &&
    error.response?.status === 403;

  const hasAuthToken = Boolean(getStockScreenerAuthToken());
  const totalPages = pagination?.total_pages ?? 1;
  const showTablePagination = Boolean(pagination) && totalPages > 1;

  return (
    <article className={styles.shell}>
      <div className={styles.inner}>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{t(`${p}title`)}</h1>
          <p className={styles.pageSubtitle}>{t(`${p}subtitle`)}</p>
        </header>

        <div className={styles.screenerPanel}>
          <StockScreenerFilters
            filterTab={filterTab}
            onFilterTabChange={setFilterTab}
            values={draftFilters}
            onChange={setDraftFilters}
            onApply={handleApply}
            onClear={handleClear}
            onShare={handleShare}
            filterOptions={filterOptions}
            appliedCountByTab={appliedCountByTab}
            isApplying={filtersApplying}
          />

          <div
            className={`${styles.resultsSection} ${
              showTablePagination ? styles.resultsSectionWithPagination : ""
            }`}
          >
            <div className={styles.tableToolbar}>
              <div className={styles.toolbarLeft}>
                {pagination && !error && (
                  <>
                    <span className={styles.toolbarPage}>
                      {t(`${p}toolbar.page`, {
                        current: pagination.page,
                        total: totalPages,
                      })}
                    </span>
                    <span className={styles.toolbarMeta}>
                      {useClientPagination ? (
                        matchCountStatus === "loading" ? (
                          t(`${p}resultsCountFinding`)
                        ) : matchCountStatus === "partial" ? (
                          t(`${p}resultsCountPartial`, {
                            count: matchedCount,
                          })
                        ) : (
                          t(`${p}resultsCountFiltered`, {
                            shown: tableRows.length,
                            total: matchedCount,
                          })
                        )
                      ) : (
                        t(`${p}resultsCount`, {
                          count: pagination.total,
                        })
                      )}
                    </span>
                  </>
                )}
              </div>
              <div className={styles.viewTabs} role="tablist">
                {VIEW_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={viewTab === tab}
                    className={`${styles.viewTab} ${viewTab === tab ? styles.viewTabActive : ""}`}
                    onClick={() => setViewTab(tab)}
                  >
                    {t(`${p}viewTabs.${tab}`)}
                  </button>
                ))}
              </div>
            </div>

            {errorMessage && (
              <div className={styles.errorBanner}>
                <Alert
                  type={forbidden ? "warning" : "error"}
                  showIcon
                  message={
                    forbidden && !hasAuthToken
                      ? t(`${p}errors.noToken`)
                      : forbidden
                        ? t(`${p}errors.forbidden`)
                        : t(`${p}errors.loadFailed`)
                  }
                  description={errorMessage}
                  action={
                    <button type="button" onClick={() => void refetch()}>
                      {t(`${p}errors.retry`)}
                    </button>
                  }
                />
              </div>
            )}

            <div className={`${styles.tableWrap} ${styles.denseTable}`}>
              <Table<StockScreenerRow>
                rowKey="symbol"
                loading={tableLoading}
                columns={columns}
                dataSource={tableRows}
                pagination={false}
                size="small"
                bordered
                tableLayout="fixed"
                scroll={{ x: tableScrollX }}
                className={styles.denseTable}
              />
            </div>

          </div>

          {showTablePagination && pagination && (
            <div className={styles.paginationWrap}>
              <CustomPagination
                current={pagination.page}
                pageSize={pagination.limit}
                total={pagination.total}
                onChange={handlePageChange}
              />
            </div>
          )}
        </div>

        <StockScreenerSeoContent />
      </div>
    </article>
  );
}
