import type { SecFilingItem } from "../../../../../../api/services/financial-integration.type";

export interface FilingData {
  key: string;
  document: string;
  fillingDate: string;
  fillingDatePrice: string;
  documentDate: string;
  link?: string;
}

export const formatDate = (dateString: string): string => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
};

export const formatPriceWithChange = (
  price: number | undefined | null,
  changePercent: number | undefined | null
): string => {
  const safePrice = price ?? 0;
  const safeChangePercent = changePercent ?? 0;
  
  const formattedPrice = `$${safePrice.toFixed(2)}`;
  const sign = safeChangePercent >= 0 ? "+" : "";
  const formattedChange = `${sign}${safeChangePercent.toFixed(2)}%`;
  return `${formattedPrice} (${formattedChange})`;
};

export const transformSecFilingData = (
  data: SecFilingItem[]
): FilingData[] => {
  return data.map((item, index) => ({
    key: `${item.cik}-${item.filingDate}-${index}`,
    document: item.formType || "N/A",
    fillingDate: formatDate(item.filingDate),
    fillingDatePrice: formatPriceWithChange(
      item.filingDatePrice,
      item.changePercent
    ),
    documentDate: formatDate(item.acceptedDate),
    link: item.finalLink || item.link,
  }));
};

