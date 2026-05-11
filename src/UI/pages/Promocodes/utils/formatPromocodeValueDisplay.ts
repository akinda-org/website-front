export type PromocodeDurationUnit = "cycle" | "month";

/**
 * Localized-style duration fragment: "1 cycle" / "3 cycles" / "1 month" / "3 months".
 */
export function formatPromocodeDurationPart(
  billingCycles: number,
  durationUnit: PromocodeDurationUnit = "cycle",
): string {
  const n = Math.max(0, Math.floor(billingCycles));
  if (durationUnit === "month") {
    return n === 1 ? "1 month" : `${n} months`;
  }
  return n === 1 ? "1 cycle" : `${n} cycles`;
}

/**
 * Admin promocode Value line, e.g. "-20% for 3 cycles" or "-10$ for 1 month".
 */
export function formatPromocodeValueDisplay(
  type: string,
  discountValue: number,
  billingCycles: number,
  options?: { durationUnit?: PromocodeDurationUnit },
): string {
  const durationUnit = options?.durationUnit ?? "cycle";
  const durationPart = formatPromocodeDurationPart(billingCycles, durationUnit);

  switch (type) {
    case "percent_discount":
      return `-${discountValue}% for ${durationPart}`;
    case "fixed_discount":
      return `-${discountValue}$ for ${durationPart}`;
    case "free_plan":
      return `-${discountValue}% for ${durationPart}`;
    default:
      return `-${discountValue} for ${durationPart}`;
  }
}
