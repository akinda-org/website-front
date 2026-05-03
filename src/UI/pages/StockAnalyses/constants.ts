export const SIGNAL_OPTIONS = [
  { value: "strong-buy", label: "Strong Buy" },
  { value: "buy", label: "Buy" },
  { value: "sell", label: "Sell" },
  { value: "strong-sell", label: "Strong Sell" },
];

export const SIGNAL_DISPLAY_MAP: Record<string, string> = {
  "strong-buy": "Strong Buy",
  buy: "Buy",
  sell: "Sell",
  "strong-sell": "Strong Sell",
};

export const UPDATE_OPTIONS = [
  { value: "hold", label: "Hold" },
  { value: "sell", label: "Sell" },
  { value: "strong-sell", label: "Strong Sell" },
  { value: "buy", label: "Buy" },
];

const UPDATE_OPTION_VALUES = new Set(
  UPDATE_OPTIONS.map((o) => String(o.value)),
);

/** Map API text to an UPDATE_OPTIONS value. Uses only `updated_result` semantics — not `signal`. */
export function toUpdateOptionValue(raw: string | undefined): string {
  if (!raw?.trim()) return "hold";
  const n = raw.trim().toLowerCase().replace(/\s+/g, "-");
  if (UPDATE_OPTION_VALUES.has(n)) return n;
  if (n === "strong-buy") return "buy";
  return "hold";
}

export const RESULT_OPTIONS = [
  { value: "Take 1", label: "Take 1" },
  { value: "Take 2", label: "Take 2" },
  { value: "Take 3", label: "Take 3" },
  { value: "Stoploss", label: "Stoploss" },
];
