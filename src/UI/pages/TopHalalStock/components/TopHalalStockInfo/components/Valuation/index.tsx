import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { useMarginOfSafety } from "../../../../../../../api/services/financial-integration.hooks";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";

export default function Valuation() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const tabType = "valuation";
  const { data, isLoading, error } = useTrackTabAccess(tabType, symbol);

  const token = (data?.data as Record<string, unknown>)?.token ?? data?.data;
  const hasToken = !!data?.success && !!token;
  const tabAccessToken = typeof token === "string" ? token : undefined;
  const showLockDisplay = error ? is402Error(error) : false;

  const { data: marginOfSafety } = useMarginOfSafety(
    { symbol, tabAccessToken },
    { enabled: !!user && hasToken },
  );

  if (!user) {
    return <LockDisplay />;
  }

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "400px",
          display: "flex",
          justifyContent: "center",
          padding: "40px",
        }}
      >
        {t("pages.common.loading")}
      </div>
    );
  }

  return (
    <>
      <BusinessPredictability
        stockPrice={marginOfSafety?.data.currentPrice}
        fairValue={marginOfSafety?.data.intrinsicValue}
        marginOfSafety={marginOfSafety?.data.marginOfSafety ?? 0}
        priceTarget={marginOfSafety?.data.targetPrice}
      />
      <ValuationRatios
        symbol={symbol}
        period="annual"
        tabAccessToken={tabAccessToken}
      />
    </>
  );
}
