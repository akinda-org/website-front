import { useParams } from "react-router-dom";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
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
  const tabType = "summary";
  const { data, isLoading, error } = useTrackTabAccess(tabType, symbol);

  const token = (data?.data as Record<string, unknown>)?.token ?? data?.data;
  const hasToken = !!data?.success && !!token;
  const showLockDisplay = error ? is402Error(error) : false;

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isLoading || !hasToken) {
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

  const tabAccessToken =
    typeof token === "string" ? token : undefined;

  return (
    <div className={styles.contentWrapper}>
      <div className={styles.separateTwoContainer}>
        <TradingViewWidget symbol={symbol} />
        <AkindaRankingScore tabAccessToken={tabAccessToken} />
      </div>
      <div className={styles.rankingContainer}>{/* <AmazonCharts /> */}</div>
      <div className={styles.separateTwoContainer}>
        <KeyStatsTable tabAccessToken={tabAccessToken} />
        <SwotAnalyzTable tabAccessToken={tabAccessToken} />
      </div>
      {/* <div className={styles.separateTwoContainer}>
        <AmznAnalisys />
        <AmznNews />
      </div> */}
      {/* <div className={styles.separateTwoContainer}> */}
      <CompanyProfile tabAccessToken={tabAccessToken} />
      {/* <Fillings /> */}
      {/* </div> */}
    </div>
  );
}
