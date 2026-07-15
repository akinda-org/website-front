import type { Card } from "../../../../api/services/card.type";

export type CardBrand =
  | "visa"
  | "mastercard"
  | "amex"
  | "uzcard"
  | "humo"
  | "unknown";

const BRAND_LABEL: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  uzcard: "Uzcard",
  humo: "Humo",
  unknown: "Card",
};

export const detectCardBrand = (cardNumber?: string | null): CardBrand => {
  const digits = (cardNumber ?? "").replace(/\D/g, "");
  if (digits.startsWith("8600")) return "uzcard";
  if (digits.startsWith("9860")) return "humo";
  if (digits.startsWith("4")) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  return "unknown";
};

export const getCardLast4 = (cardNumber?: string | null): string =>
  (cardNumber ?? "").replace(/\D/g, "").slice(-4) || "****";

export const formatExpireDate = (date?: string | null): string => {
  if (!date) return "—";
  if (date.includes("/")) return date;
  if (date.includes("-")) {
    const [year, month] = date.split("-");
    return `${month}/${year.slice(-2)}`;
  }
  return date;
};

export const getCardBrandLabel = (brand: CardBrand): string => BRAND_LABEL[brand];

/** Title line for checkout card row (e.g. "Uzcard ending in 1234"). */
export const getCardTitle = (card: Card): string => {
  const trimmed = (card.card_name ?? "").trim();
  if (trimmed) {
    const lower = trimmed.toLowerCase();
    if (
      lower.includes("ending") ||
      lower.includes("stripe") ||
      trimmed.includes("****")
    ) {
      return trimmed;
    }
  }
  const brand = detectCardBrand(card.card_number);
  const last4 = getCardLast4(card.card_number);
  return `${getCardBrandLabel(brand)} ending in ${last4}`;
};

export const getCardBrand = (card: Card): CardBrand =>
  detectCardBrand(card.card_number);
