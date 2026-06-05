import axios from "axios";
import { getStockScreener } from "../../../api/services/stock-screener.api";
import type {
  ScreenerFilterOptions,
  StockScreenerRow,
} from "../../../api/services/stock-screener.type";
import { applyScreenerClientFilters } from "./applyScreenerClientFilters";
import type { ScreenerFilterValues } from "./screenerFilterFields";
import {
  deriveScreenerTotalPages,
  filtersToQuery,
  SCREENER_PAGE_SIZE,
} from "./screenerQuery";

const SCAN_LIMIT = 100;
const PARALLEL_REQUESTS = 10;

export type FilteredScanCountStatus = "loading" | "partial" | "complete";

export interface FilteredScanSnapshot {
  rows: StockScreenerRow[];
  filterOptions?: ScreenerFilterOptions;
  matchedCount: number;
  isComplete: boolean;
  apiTotalPages: number;
  apiPagesFetched: number;
}

export interface FilteredScreenerPageResult extends FilteredScanSnapshot {}

interface ScanCacheEntry {
  filteredRows: StockScreenerRow[];
  seenSymbols: Set<string>;
  apiPagesFetched: number;
  totalApiPages: number;
  filterOptions?: ScreenerFilterOptions;
}

const scanCache = new Map<string, ScanCacheEntry>();
const scanChains = new Map<string, Promise<FilteredScreenerPageResult>>();
const scanListeners = new Map<string, Set<() => void>>();
const activeBackgroundCancels = new Map<string, () => void>();
const scanAbortControllers = new Map<string, AbortController>();

const filtersCacheKey = (filters: ScreenerFilterValues): string =>
  JSON.stringify(filters);

const deriveApiScanTotalPages = (total: number): number =>
  deriveScreenerTotalPages(total, SCAN_LIMIT);

const notifyScanListeners = (key: string) => {
  scanListeners.get(key)?.forEach((listener) => listener());
};

const getScanSignal = (key: string): AbortSignal => {
  let controller = scanAbortControllers.get(key);
  if (!controller || controller.signal.aborted) {
    controller = new AbortController();
    scanAbortControllers.set(key, controller);
  }
  return controller.signal;
};

const shouldStopScan = (
  key: string,
  isCancelled?: () => boolean,
): boolean => {
  const controller = scanAbortControllers.get(key);
  return Boolean(isCancelled?.() || controller?.signal.aborted);
};

const isAbortError = (error: unknown): boolean =>
  axios.isCancel(error) ||
  (error instanceof DOMException && error.name === "AbortError");

export const subscribeFilteredScan = (
  filters: ScreenerFilterValues,
  listener: () => void,
): (() => void) => {
  const key = filtersCacheKey(filters);
  const set = scanListeners.get(key) ?? new Set();
  set.add(listener);
  scanListeners.set(key, set);
  return () => {
    set.delete(listener);
    if (set.size === 0) scanListeners.delete(key);
  };
};

export const getFilteredScanSnapshot = (
  filters: ScreenerFilterValues,
): FilteredScanSnapshot | undefined => {
  const cache = scanCache.get(filtersCacheKey(filters));
  if (!cache) return undefined;
  return buildSnapshot(cache);
};

/** Drop cached rows and abort in-flight requests for a filter set. */
export const invalidateFilteredScanCache = (
  filters: ScreenerFilterValues,
): void => {
  const key = filtersCacheKey(filters);
  activeBackgroundCancels.get(key)?.();
  scanAbortControllers.get(key)?.abort();
  scanAbortControllers.delete(key);
  scanCache.delete(key);
  scanChains.delete(key);
  notifyScanListeners(key);
};

const getOrCreateCache = (key: string): ScanCacheEntry => {
  const existing = scanCache.get(key);
  if (existing) return existing;

  const entry: ScanCacheEntry = {
    filteredRows: [],
    seenSymbols: new Set(),
    apiPagesFetched: 0,
    totalApiPages: 1,
  };
  scanCache.set(key, entry);
  return entry;
};

const buildSnapshot = (cache: ScanCacheEntry): FilteredScanSnapshot => ({
  /** New array each notify so React sees reference changes when the scan grows. */
  rows: [...cache.filteredRows],
  filterOptions: cache.filterOptions,
  matchedCount: cache.filteredRows.length,
  isComplete: cache.apiPagesFetched >= cache.totalApiPages,
  apiTotalPages: cache.totalApiPages,
  apiPagesFetched: cache.apiPagesFetched,
});

const appendFilteredBatch = (
  cache: ScanCacheEntry,
  rawBatch: StockScreenerRow[],
  appliedFilters: ScreenerFilterValues,
) => {
  if (rawBatch.length === 0) return;

  for (const row of applyScreenerClientFilters(rawBatch, appliedFilters)) {
    const symbol = row.symbol.trim().toUpperCase();
    if (!symbol || cache.seenSymbols.has(symbol)) continue;
    cache.seenSymbols.add(symbol);
    cache.filteredRows.push(row);
  }
};

const fetchApiPageBatch = async (
  appliedFilters: ScreenerFilterValues,
  cache: ScanCacheEntry,
  batchStart: number,
  signal: AbortSignal,
): Promise<void> => {
  const pages = Array.from(
    { length: PARALLEL_REQUESTS },
    (_, index) => batchStart + index,
  ).filter((p) => p <= cache.totalApiPages);

  if (pages.length === 0) return;

  const responses = await Promise.all(
    pages.map((apiPage) =>
      getStockScreener(
        filtersToQuery(appliedFilters, apiPage, SCAN_LIMIT),
        { signal },
      ),
    ),
  );

  for (const response of responses) {
    appendFilteredBatch(cache, response.data, appliedFilters);
    if (!cache.filterOptions) {
      cache.filterOptions = response.filterOptions;
    }
  }

  cache.apiPagesFetched = Math.max(cache.apiPagesFetched, pages[pages.length - 1]);
};

const runEnsureFilteredRows = async (
  appliedFilters: ScreenerFilterValues,
  minFilteredRows: number,
  isCancelled?: () => boolean,
): Promise<FilteredScreenerPageResult> => {
  const key = filtersCacheKey(appliedFilters);
  const cache = getOrCreateCache(key);
  const signal = getScanSignal(key);

  while (true) {
    if (shouldStopScan(key, isCancelled)) {
      notifyScanListeners(key);
      return buildSnapshot(cache);
    }

    const snapshot = buildSnapshot(cache);

    if (snapshot.isComplete || snapshot.matchedCount >= minFilteredRows) {
      notifyScanListeners(key);
      return snapshot;
    }

    if (cache.apiPagesFetched === 0) {
      try {
        const first = await getStockScreener(
          filtersToQuery(appliedFilters, 1, SCAN_LIMIT),
          { signal },
        );
        const filtered = applyScreenerClientFilters(first.data, appliedFilters);
        cache.filteredRows = [];
        cache.seenSymbols = new Set();
        for (const row of filtered) {
          const symbol = row.symbol.trim().toUpperCase();
          if (!symbol || cache.seenSymbols.has(symbol)) continue;
          cache.seenSymbols.add(symbol);
          cache.filteredRows.push(row);
        }
        cache.apiPagesFetched = 1;
        cache.totalApiPages = deriveApiScanTotalPages(first.pagination.total);
        cache.filterOptions = first.filterOptions;
        notifyScanListeners(key);
      } catch (error) {
        if (shouldStopScan(key, isCancelled) || isAbortError(error)) {
          notifyScanListeners(key);
          return buildSnapshot(cache);
        }
        throw error;
      }
      continue;
    }

    const nextStart = cache.apiPagesFetched + 1;
    if (nextStart > cache.totalApiPages) {
      notifyScanListeners(key);
      return buildSnapshot(cache);
    }

    try {
      await fetchApiPageBatch(appliedFilters, cache, nextStart, signal);
      notifyScanListeners(key);
    } catch (error) {
      if (shouldStopScan(key, isCancelled) || isAbortError(error)) {
        notifyScanListeners(key);
        return buildSnapshot(cache);
      }
      throw error;
    }
  }
};

/** Serialized per filter set so concurrent page requests share one scan. */
export const ensureFilteredScreenerRows = (
  appliedFilters: ScreenerFilterValues,
  minFilteredRows: number,
  options?: { isCancelled?: () => boolean },
): Promise<FilteredScreenerPageResult> => {
  const key = filtersCacheKey(appliedFilters);
  const minRows = Math.max(0, minFilteredRows);

  const previous = scanChains.get(key) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(() =>
      runEnsureFilteredRows(appliedFilters, minRows, options?.isCancelled),
    );

  scanChains.set(key, next);
  return next;
};

export const fetchFilteredScreenerViewport = (
  appliedFilters: ScreenerFilterValues,
  displayPage: number,
  pageSize: number = SCREENER_PAGE_SIZE,
): Promise<FilteredScreenerPageResult> =>
  ensureFilteredScreenerRows(
    appliedFilters,
    Math.max(1, displayPage) * pageSize,
  );

/** Continue scanning in background until the full filtered count is known. */
export const startBackgroundCountScan = (
  appliedFilters: ScreenerFilterValues,
): (() => void) => {
  const key = filtersCacheKey(appliedFilters);
  let cancelled = false;

  activeBackgroundCancels.get(key)?.();

  const cancel = () => {
    cancelled = true;
    activeBackgroundCancels.delete(key);
  };
  activeBackgroundCancels.set(key, cancel);

  void (async () => {
    try {
      if (!cancelled) {
        await ensureFilteredScreenerRows(
          appliedFilters,
          Number.MAX_SAFE_INTEGER,
          { isCancelled: () => cancelled },
        );
      }
    } finally {
      if (!cancelled) notifyScanListeners(key);
      activeBackgroundCancels.delete(key);
    }
  })();

  return cancel;
};

export const sliceFilteredDatasetPage = (
  rows: StockScreenerRow[],
  displayPage: number,
  pageSize: number = SCREENER_PAGE_SIZE,
): StockScreenerRow[] => {
  const start = (displayPage - 1) * pageSize;
  return rows.slice(start, start + pageSize);
};
