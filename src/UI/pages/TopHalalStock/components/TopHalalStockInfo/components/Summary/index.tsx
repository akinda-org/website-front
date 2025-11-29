import { AmazonCharts, AmznAnalisys, AmznNews } from "./component";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import { CompanyProfile } from "./component/CompanyProfile";
import styles from "./index.module.css";
import { AkindaRankingScore } from "../Ranking/components/AkindaRankingScore";
import { useAuth } from "../../../../../../../api/auth/AuthProvider";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";

export default function Summary() {
  const { user } = useAuth();

  if (!user) {
    return <LockDisplay />;
  }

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
      {/* <div className={styles.separateTwoContainer}> */}
      <CompanyProfile />
      {/* <Fillings /> */}
      {/* </div> */}
    </div>
  );
}
