import { useParams } from "react-router-dom";
import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";
import { useMarginOfSafety } from "../../../../../../../api/services/financial-integration.hooks";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";

export default function Valuation() {
  const { user } = useAuth();
  const { symbol } = useParams();

  const { data: marginOfSafety } = useMarginOfSafety(
    { symbol: symbol || "" },
    { enabled: !!user }
  );

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <>
      <BusinessPredictability
        stockPrice={marginOfSafety?.data.currentPrice}
        fairValue={marginOfSafety?.data.intrinsicValue}
        marginOfSafety={marginOfSafety?.data.marginOfSafety ?? 0}
        priceTarget={marginOfSafety?.data.targetPrice}
        // priceTargetChange={}
        // status={}
        // rating={}
      />
      <ValuationRatios symbol={symbol || ""} period="annual" />
    </>
  );
}
