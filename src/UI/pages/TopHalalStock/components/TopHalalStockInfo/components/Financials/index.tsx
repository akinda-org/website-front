import { FinancialsTable } from "./components/FinancialsTable";

// TODO: Get symbol from parent component or URL params
// For now using hardcoded value as placeholder
const DEFAULT_SYMBOL = "AMZN";

export default function Financials() {
  return <FinancialsTable symbol={DEFAULT_SYMBOL} />;
}
