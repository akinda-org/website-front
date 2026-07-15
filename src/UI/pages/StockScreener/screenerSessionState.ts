import type { ScreenerFilterTab } from "../../../api/services/stock-screener.type";
import {
  EMPTY_FILTERS,
  type ScreenerFilterValues,
} from "./screenerFilterFields";
import { sanitizeFiltersFromUrl } from "./screenerUrlState";

const SESSION_KEY = "akinda.stockScreener.session";

export type ScreenerSessionState = {
  filterTab: ScreenerFilterTab;
  appliedFilters: ScreenerFilterValues;
  draftFilters: ScreenerFilterValues;
  page: number;
};

const isFilterTab = (value: unknown): value is ScreenerFilterTab =>
  value === "descriptive" ||
  value === "fundamental" ||
  value === "technical" ||
  value === "all";

const readFilters = (value: unknown): ScreenerFilterValues | null => {
  if (!value || typeof value !== "object") return null;
  return sanitizeFiltersFromUrl(value as ScreenerFilterValues);
};

export const loadScreenerSessionState = (): ScreenerSessionState | null => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<ScreenerSessionState>;
    const appliedFilters = readFilters(parsed.appliedFilters);
    if (!appliedFilters) return null;

    const draftFilters = readFilters(parsed.draftFilters) ?? appliedFilters;
    const filterTab = isFilterTab(parsed.filterTab)
      ? parsed.filterTab
      : "descriptive";

    const pageRaw = Number(parsed.page);
    const page =
      Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

    return { filterTab, appliedFilters, draftFilters, page };
  } catch {
    return null;
  }
};

export const saveScreenerSessionState = (state: ScreenerSessionState): void => {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / private mode errors.
  }
};

export const clearScreenerSessionState = (): void => {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(SESSION_KEY);
};

export const createEmptyScreenerSessionState = (): ScreenerSessionState => ({
  filterTab: "descriptive",
  appliedFilters: EMPTY_FILTERS,
  draftFilters: EMPTY_FILTERS,
  page: 1,
});
