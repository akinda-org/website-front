import { useParams } from "react-router-dom";
import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";

export default function Valuation() {
  const { symbol } = useParams();
  return (
    <>
      <BusinessPredictability />
      <ValuationRatios symbol={symbol || ""} period="annual" />
    </>
  );
}
