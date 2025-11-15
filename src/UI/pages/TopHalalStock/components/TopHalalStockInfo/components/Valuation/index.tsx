import { useParams } from "react-router-dom";
import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";
import { useMarginOfSafety } from "../../../../../../../api/services/financial-integration.hooks";

export default function Valuation() {
  const { symbol } = useParams();

  const { data: marginOfSafety } = useMarginOfSafety({ symbol: symbol || "" });

  return (
    <>
      <BusinessPredictability
        stockPrice={marginOfSafety?.data.currentPrice}
        fairValue={marginOfSafety?.data.intrinsicValue}
        marginOfSafety={marginOfSafety?.data.marginOfSafety || 0}
        priceTarget={marginOfSafety?.data.targetPrice}
        // priceTargetChange={}
        // status={}
        // rating={}
      />
      <ValuationRatios symbol={symbol || ""} period="annual" />
    </>
  );
}
