import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  setTabAccessToken,
  setTabTokenEnabled,
} from "../../../../../../../api/auth/tabAccessTokenStore";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import type { TrackTabAccessResponse } from "../../../../../../../api/services/tabs.type";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { AkindaRankingScore } from "../Ranking/components/AkindaRankingScore";
import { CompanyProfile } from "./component/CompanyProfile";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import TradingViewWidget from "./component/TradingViewWidget";
import styles from "./index.module.css";

export default function Summary() {
  const { symbol = "AAPL" } = useParams<{ symbol: string }>();
  const { mutateAsync: trackTabAccess, isPending } = useTrackTabAccess();
  const [hasToken, setHasToken] = useState(false);
  const [showLockDisplay, setShowLockDisplay] = useState(false);

  useEffect(() => {
    if (!symbol) return;

    trackTabAccess({ tabType: "summary", symbol })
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

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isPending || !hasToken) {
    return (
      <div className={styles.contentWrapper} style={{ minHeight: "400px" }}>
        <div
          style={{ display: "flex", justifyContent: "center", padding: "40px" }}
        >
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.contentWrapper}>
      <div className={styles.separateTwoContainer}>
        <TradingViewWidget symbol={symbol} />
        <AkindaRankingScore />
      </div>
      <div className={styles.rankingContainer}>{/* <AmazonCharts /> */}</div>
      <div className={styles.separateTwoContainer}>
        <KeyStatsTable />
        <SwotAnalyzTable />
      </div>
      {/* <div className={styles.separateTwoContainer}>
        <AmznAnalisys />
        <AmznNews />
      </div> */}
      {/* <div className={styles.separateTwoContainer}> */}
      <CompanyProfile />
      {/* <Fillings /> */}
      {/* </div> */}
    </div>
  );
}
