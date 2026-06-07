import type {
  StockScreenerPagination,
  StockScreenerQuery,
} from "../../../api/services/stock-screener.type";
import type { ScreenerFilterValues } from "./screenerFilterFields";

export const SCREENER_PAGE_SIZE = 20;

/** UI page count from item total — ignores stale API total_pages. */
export const deriveScreenerTotalPages = (
  total: number,
  limit: number = SCREENER_PAGE_SIZE,
): number =>
  Math.max(1, Math.ceil(Math.max(0, total) / Math.max(1, limit)));

/** Keeps toolbar, footer pagination, and API total in sync. */
export const normalizeScreenerUIPagination = (
  pagination: StockScreenerPagination,
  displayPage?: number,
): StockScreenerPagination => {
  const limit = Math.max(1, pagination.limit || SCREENER_PAGE_SIZE);
  const total = Math.max(0, pagination.total);

  return {
    page: displayPage ?? pagination.page,
    limit,
    total,
    total_pages: deriveScreenerTotalPages(total, limit),
  };
};

export const filtersToQuery = (
  filters: ScreenerFilterValues,
  page: number,
  limit: number = SCREENER_PAGE_SIZE,
): StockScreenerQuery => {
  const query: StockScreenerQuery = { page, limit };

  if (filters.sector) query.sector = filters.sector;
  if (filters.industry) query.industry = filters.industry;
  if (filters.halalOnly) query.status = "HALAL";

  return query;
};
