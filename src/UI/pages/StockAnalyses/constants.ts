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
  { value: "Hold", label: "Hold" },
  { value: "Sell", label: "Sell" },
  { value: "Strong Sell", label: "Strong Sell" },
  { value: "Buy", label: "Buy" },
];

export const RESULT_OPTIONS = [
  { value: "Take 1", label: "Take 1" },
  { value: "Take 2", label: "Take 2" },
  { value: "Take 3", label: "Take 3" },
  { value: "Stoploss", label: "Stoploss" },
];
