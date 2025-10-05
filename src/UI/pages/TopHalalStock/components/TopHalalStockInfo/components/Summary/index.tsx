import { AmazonCharts, AmznAnalisys, AmznNews } from "./component";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import { CompanyProfile } from "./component/CompanyProfile";
import { Fillings } from "./component/Fillings";
import styles from "./index.module.css";
import { AkindaRankingScore } from "./component/AkindaRankingScore";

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
      <div className={styles.separateTwoContainer}>
        <CompanyProfile />
        <Fillings />
      </div>
    </div>
  );
}
