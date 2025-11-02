import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";

// TODO: Get symbol from parent component or URL params
// For now using hardcoded value as placeholder
const DEFAULT_SYMBOL = "AMZN";

export default function Valuation() {
  return (
    <>
      <BusinessPredictability />
      <ValuationRatios symbol={DEFAULT_SYMBOL} period="annual" />;
    </>
  );
}
