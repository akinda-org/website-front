import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { stockScreenerKeys } from "../../../api/services/stock-screener.hooks";
import type { ScreenerFilterOptions } from "../../../api/services/stock-screener.type";
import type { StockScreenerRow } from "../../../api/services/stock-screener.type";
import {
  fetchFilteredScreenerViewport,
  getFilteredScanSnapshot,
  invalidateFilteredScanCache,
  startBackgroundCountScan,
  subscribeFilteredScan,
  type FilteredScanCountStatus,
  type FilteredScanSnapshot,
} from "./fetchFilteredScreenerDataset";
import type { ScreenerFilterValues } from "./screenerFilterFields";
import { deriveScreenerTotalPages, SCREENER_PAGE_SIZE } from "./screenerQuery";

export interface FilteredScreenerDataset {
  rows: StockScreenerRow[];
  filterOptions?: ScreenerFilterOptions;
  isComplete: boolean;
  matchedCount: number;
  countStatus: FilteredScanCountStatus;
}

const filtersCacheKey = (filters: ScreenerFilterValues): string =>
  JSON.stringify(filters);

export const useFilteredScreenerDataset = (
  appliedFilters: ScreenerFilterValues,
  displayPage: number,
  enabled = true,
) => {
  const [snapshot, setSnapshot] = useState<FilteredScanSnapshot | undefined>();
  const prevFiltersRef = useRef(appliedFilters);

  const syncSnapshot = useCallback(() => {
    setSnapshot(getFilteredScanSnapshot(appliedFilters));
  }, [appliedFilters]);

  useEffect(() => {
    if (
      filtersCacheKey(prevFiltersRef.current) !== filtersCacheKey(appliedFilters)
    ) {
      invalidateFilteredScanCache(prevFiltersRef.current);
      prevFiltersRef.current = appliedFilters;
      setSnapshot(undefined);
    }
  }, [appliedFilters]);

  useEffect(() => {
    if (!enabled) {
      setSnapshot(undefined);
      return;
    }
    syncSnapshot();
    return subscribeFilteredScan(appliedFilters, syncSnapshot);
  }, [appliedFilters, enabled, syncSnapshot]);

  const viewportQuery = useQuery({
    queryKey: [
      ...stockScreenerKeys.all,
      "filtered-viewport",
      appliedFilters,
      displayPage,
    ],
    queryFn: () => fetchFilteredScreenerViewport(appliedFilters, displayPage),
    staleTime: 2 * 60_000,
    placeholderData: (previousData, previousQuery) => {
      if (!previousQuery?.queryKey || !previousData) return undefined;
      const [, , , prevFilters, prevPage] = previousQuery.queryKey as [
        string,
        string,
        string,
        ScreenerFilterValues,
        number,
      ];
      if (
        prevFilters === appliedFilters &&
        prevPage !== displayPage
      ) {
        return previousData;
      }
      return undefined;
    },
    enabled,
  });

  useEffect(() => {
    if (!enabled || viewportQuery.isLoading || !viewportQuery.isSuccess) {
      return;
    }

    const snap =
      getFilteredScanSnapshot(appliedFilters) ?? viewportQuery.data;
    if (snap?.isComplete) return;

    return startBackgroundCountScan(appliedFilters);
  }, [
    appliedFilters,
    enabled,
    viewportQuery.isLoading,
    viewportQuery.isSuccess,
    viewportQuery.data,
  ]);

  useEffect(() => {
    if (viewportQuery.data) syncSnapshot();
  }, [viewportQuery.data, syncSnapshot]);

  const data = useMemo((): FilteredScreenerDataset | undefined => {
    const snap = snapshot ?? viewportQuery.data;
    if (!snap && viewportQuery.isLoading) return undefined;
    if (!snap) return undefined;

    const countStatus: FilteredScanCountStatus = viewportQuery.isLoading
      ? "loading"
      : snap.isComplete
        ? "complete"
        : "partial";

    return {
      rows: snap.rows,
      filterOptions: snap.filterOptions,
      isComplete: snap.isComplete,
      matchedCount: snap.matchedCount,
      countStatus,
    };
  }, [snapshot, viewportQuery.data, viewportQuery.isLoading]);

  const isScanning = Boolean(
    enabled &&
      data &&
      !data.isComplete &&
      !viewportQuery.isLoading,
  );

  return {
    data,
    matchedCount: data?.matchedCount ?? 0,
    countStatus: data?.countStatus ?? (viewportQuery.isLoading ? "loading" : "partial"),
    isLoading: viewportQuery.isLoading,
    isFetching: viewportQuery.isFetching,
    isScanning,
    isComplete: Boolean(data?.isComplete),
    error: viewportQuery.error,
    refetch: async () => {
      invalidateFilteredScanCache(appliedFilters);
      setSnapshot(undefined);
      await viewportQuery.refetch();
      if (!getFilteredScanSnapshot(appliedFilters)?.isComplete) {
        startBackgroundCountScan(appliedFilters);
      }
    },
  };
};

export const getFilteredPagination = (
  rows: StockScreenerRow[],
  displayPage: number,
  matchedCount?: number,
) => {
  const total = matchedCount ?? rows.length;
  const total_pages = deriveScreenerTotalPages(total, SCREENER_PAGE_SIZE);

  return {
    page: displayPage,
    limit: SCREENER_PAGE_SIZE,
    total,
    total_pages,
  };
};
