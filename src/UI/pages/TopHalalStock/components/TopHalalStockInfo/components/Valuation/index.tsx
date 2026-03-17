import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getTabTokenEnabled,
  setTabAccessToken,
  setTabTokenEnabled,
} from "../../../../../../../api/auth/tabAccessTokenStore";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import type { TrackTabAccessResponse } from "../../../../../../../api/services/tabs.type";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { BusinessPredictability } from "../Financials/components/BusinessPredictability/BusinessPredictability";
import { ValuationRatios } from "./components/ValuationRatios";
import { useMarginOfSafety } from "../../../../../../../api/services/financial-integration.hooks";

export default function Valuation() {
  const { user } = useAuth();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const { mutateAsync: trackTabAccess, isPending } = useTrackTabAccess();
  const [hasToken, setHasToken] = useState(false);
  const [showLockDisplay, setShowLockDisplay] = useState(false);

  const { data: marginOfSafety } = useMarginOfSafety(
    { symbol },
    { enabled: !!user && getTabTokenEnabled() },
  );

  useEffect(() => {
    if (!symbol) return;

    let cancelled = false;
    trackTabAccess({ tabType: "valuation", symbol })
      .then((response: TrackTabAccessResponse) => {
        if (cancelled) return;
        const token =
          (response?.data as Record<string, unknown>)?.token ?? response?.data;
        if (response?.success && token) {
          setTabAccessToken(String(token));
          setTabTokenEnabled(true);
          setHasToken(true);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (is402Error(error)) {
          setShowLockDisplay(true);
        }
      });

    return () => {
      cancelled = true;
      setTabAccessToken(null);
      setTabTokenEnabled(false);
    };
  }, [symbol, trackTabAccess]);

  if (!user) {
    return <LockDisplay />;
  }

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isPending || !hasToken) {
    return (
      <div
        style={{
          minHeight: "400px",
          display: "flex",
          justifyContent: "center",
          padding: "40px",
        }}
      >
        Loading...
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
      <ValuationRatios symbol={symbol} period="annual" />
    </>
  );
}
