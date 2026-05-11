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
