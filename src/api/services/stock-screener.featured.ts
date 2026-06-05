import { normalizeHalalStatus } from "../../utils/halalStatus";
import {
  DEFAULT_FEATURED_TICKERS,
  isFeaturedTicker,
} from "./stock-screener.featured-tickers";
import { getStockScreener } from "./stock-screener.api";
import type { StockScreenerResponse, StockScreenerRow } from "./stock-screener.type";

const SCAN_LIMIT = 100;
const PAGES_PER_BATCH = 5;
const MAX_SCAN_PAGES = 15;

const isHalalRow = (row: StockScreenerRow): boolean =>
  normalizeHalalStatus(row.halalStatus) === "halal";

export const getFeaturedScreenerStocks = async (): Promise<StockScreenerResponse> => {
  const byTicker = new Map<string, StockScreenerRow>();
  let filterOptions: StockScreenerResponse["filterOptions"];

  for (
    let startPage = 1;
    startPage <= MAX_SCAN_PAGES && byTicker.size < DEFAULT_FEATURED_TICKERS.length;
    startPage += PAGES_PER_BATCH
  ) {
    const pages = Array.from({ length: PAGES_PER_BATCH }, (_, i) => startPage + i).filter(
      (p) => p <= MAX_SCAN_PAGES,
    );

    const responses = await Promise.all(
      pages.map((page) =>
        getStockScreener({ page, limit: SCAN_LIMIT, status: "HALAL" }),
      ),
    );

    for (const response of responses) {
      if (!filterOptions && response.filterOptions) {
        filterOptions = response.filterOptions;
      }

      for (const row of response.data) {
        const symbol = row.symbol.trim().toUpperCase();
        if (
          isFeaturedTicker(symbol) &&
          isHalalRow(row) &&
          !byTicker.has(symbol)
        ) {
          byTicker.set(symbol, row);
        }
      }
    }
  }

  const data = DEFAULT_FEATURED_TICKERS.map((ticker) => byTicker.get(ticker)).filter(
    (row): row is StockScreenerRow => row !== undefined,
  );

  return {
    data,
    pagination: {
      page: 1,
      limit: data.length,
      total: data.length,
      total_pages: 1,
    },
    filterOptions,
  };
};
