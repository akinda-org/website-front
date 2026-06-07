import type { StockAnalysis } from "../../../api/services/stock-analysis.type";

/** Stock category names from the API are English; map to i18n for display. */
export function translateStockCategoryName(
  name: string,
  t: (key: string) => string,
): string {
  switch (name) {
    case "Investors":
      return t("pages.stockAnalyses.categories.investors");
    case "Big Stocks":
      return t("pages.stockAnalyses.categories.bigStocks");
    case "Cheap Stocks":
      return t("pages.stockAnalyses.categories.cheapStocks");
    default:
      return name;
  }
}

export function getStockAnalysisCategoryLabel(
  record: StockAnalysis,
  categories: { id: string; name: string }[] | undefined,
  t: (key: string) => string,
): string {
  const name =
    record.category?.name ??
    categories?.find((category) => category.id === record.category_id)?.name;

  if (!name) return "-";
  return translateStockCategoryName(name, t);
}
