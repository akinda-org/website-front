import { ValuationRatios } from "./components/ValuationRatios";

// TODO: Get symbol from parent component or URL params
// For now using hardcoded value as placeholder
const DEFAULT_SYMBOL = "AMZN";

export default function Valuation() {
  return <ValuationRatios symbol={DEFAULT_SYMBOL} period="annual" />;
}
