import { AkindaRankingScore } from "../Ranking/components/AkindaRankingScore";
import { CompanyProfile } from "./component/CompanyProfile";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import TradingViewWidget from "./component/TradingViewWidget";
import styles from "./index.module.css";

export default function Summary() {
  return (
    <div className={styles.contentWrapper}>
      <div className={styles.separateTwoContainer}>
        <TradingViewWidget />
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
