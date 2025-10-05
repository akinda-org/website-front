import {
  AmazonCharts,
  AkindaRankingScore,
  AmznAnalisys,
  AmznNews,
} from "./component";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import styles from "./index.module.css";

export default function Summary() {
  return (
    <div className={styles.contentWrapper}>
      <div className={styles.rankingContainer}>
        <AmazonCharts />
        <AkindaRankingScore />
      </div>
      <div className={styles.separateTwoContainer}>
        <KeyStatsTable />
        <SwotAnalyzTable />
      </div>
      <div className={styles.separateTwoContainer}>
        <AmznAnalisys />
        <AmznNews />
      </div>
    </div>
  );
}
