import type { ScreenerFilterFieldKey } from "./screenerFilterFields";

const parseAmountToken = (token: string, useDollar: boolean): string => {
  const match = token.match(/^(\d+(?:\.\d+)?)([kmb])?$/i);
  if (!match) return token;

  const num = match[1];
  const unit = (match[2] || "").toLowerCase();

  if (unit === "b") return `$${num}B`;
  if (unit === "m") return useDollar ? `$${num}M` : `${num}M`;
  if (unit === "k") return `${num}K`;
  return useDollar ? `$${num}` : num;
};

export const getCompactThresholdLabel = (
  key: string,
  group: "percent" | "ratio" | "rsi",
): string => {
  if (key === "positive") return "> 0%";
  if (key === "negative") return "< 0%";

  if (key.startsWith("o")) {
    const rest = key.slice(1);
    return group === "percent" ? `> ${rest}%` : `> ${rest}`;
  }

  if (key.startsWith("u")) {
    const rest = key.slice(1);
    return group === "percent" ? `< ${rest}%` : `< ${rest}`;
  }

  return key;
};

export const getCompactDescriptiveLabel = (
  key: string,
  field: ScreenerFilterFieldKey,
): string | null => {
  if (key.startsWith("r")) {
    const parts = key.slice(1).split("_");
    if (parts.length === 2) {
      const formatPart = (value: string) =>
        field === "price" ? `$${value}` : value;
      return `${formatPart(parts[0])}–${formatPart(parts[1])}`;
    }
  }

  const useDollar = field === "market_cap" || field === "price";

  if (key.startsWith("o")) {
    return `> ${parseAmountToken(key.slice(1), useDollar)}`;
  }

  if (key.startsWith("u")) {
    return `< ${parseAmountToken(key.slice(1), useDollar)}`;
  }

  return null;
};
