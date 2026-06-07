import type { ScreenerFilterTab } from "../../../api/services/stock-screener.type";
import { hasClientOnlyFilters } from "./applyScreenerClientFilters";
import {
  FILTER_FIELDS_BY_TAB,
  type ScreenerFilterValues,
} from "./screenerFilterFields";

export const hasServerFilters = (filters: ScreenerFilterValues): boolean => {
  if (filters.halalOnly) return true;
  if (filters.sector) return true;
  if (filters.industry) return true;
  return false;
};

export const usesDefaultFeaturedView = (
  filters: ScreenerFilterValues,
): boolean => !hasServerFilters(filters) && !hasClientOnlyFilters(filters);

/** True when any filter is applied (not the featured default browse). */
export const hasActiveScreenerFilters = (
  filters: ScreenerFilterValues,
): boolean => !usesDefaultFeaturedView(filters);

export const countAppliedFiltersForTab = (
  filters: ScreenerFilterValues,
  tab: ScreenerFilterTab,
): number => {
  const fields = FILTER_FIELDS_BY_TAB[tab];
  let count = fields.filter((key) => Boolean(filters[key])).length;

  if ((tab === "descriptive" || tab === "all") && filters.halalOnly) {
    count += 1;
  }

  return count;
};

export type AppliedFiltersCountByTab = Record<ScreenerFilterTab, number>;

export const countAppliedFiltersByTab = (
  filters: ScreenerFilterValues,
): AppliedFiltersCountByTab => ({
  descriptive: countAppliedFiltersForTab(filters, "descriptive"),
  fundamental: countAppliedFiltersForTab(filters, "fundamental"),
  technical: countAppliedFiltersForTab(filters, "technical"),
  all: countAppliedFiltersForTab(filters, "all"),
});
