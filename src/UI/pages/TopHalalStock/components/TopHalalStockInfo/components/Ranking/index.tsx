import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  setTabAccessToken,
  setTabTokenEnabled,
} from "../../../../../../../api/auth/tabAccessTokenStore";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import type { TrackTabAccessResponse } from "../../../../../../../api/services/tabs.type";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { ProfitabilityTable } from "./components/ProfitabilityTable";
import { LiquidityTable } from "./components/LiquidityTable";
import { GFValueTable } from "./components/GFValueTable";
import { FinancialStrengthTable } from "./components/FinancialStrengthTable";
import { GrowthTable } from "./components/GrowthTable";
import { MomentumTable } from "./components/MomentumTable";
import { DividendTable } from "./components/DividendTable";
import { AkindaRankingScore } from "./components/AkindaRankingScore";
import styles from "./index.module.css";

export default function Ranking() {
  const { user } = useAuth();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const { mutateAsync: trackTabAccess, isPending } = useTrackTabAccess();
  const [hasToken, setHasToken] = useState(false);
  const [showLockDisplay, setShowLockDisplay] = useState(false);

  useEffect(() => {
    if (!symbol) return;

    trackTabAccess({ tabType: "akinda_ranking", symbol })
      .then((response: TrackTabAccessResponse) => {
        const token =
          (response?.data as Record<string, unknown>)?.token ?? response?.data;
        if (response?.success && token) {
          setTabAccessToken(String(token));
          setTabTokenEnabled(true);
          setHasToken(true);
        }
      })
      .catch((error: unknown) => {
        if (is402Error(error)) {
          setShowLockDisplay(true);
        }
      });

    return () => {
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
      <div className={styles.wrapper} style={{ minHeight: "400px" }}>
        <div
          style={{ display: "flex", justifyContent: "center", padding: "40px" }}
        >
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <AkindaRankingScore />
      <div className={styles.separateTwoContainer}>
        <div>
          <ProfitabilityTable />
          <GFValueTable />
          <GrowthTable />
        </div>
        <div>
          <LiquidityTable />
          <FinancialStrengthTable />
          <MomentumTable />
          <DividendTable />
        </div>
      </div>
    </div>
  );
}
