import { EPSSurpriseEstimatesQuarter } from "./components/EPSSurpriseEstimatesQuarter";
import { LatestQuarterEarnings } from "./components/LatestQuarterEarnings";
import { Transcripts } from "./components/Tanscripts";
import { UpcomingQuarterEarnings } from "./components/UpcomingQuarterEarnings";
import styles from "./index.module.css";

export default function Earnings() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.separateTwoContainer}>
        <LatestQuarterEarnings />
        <UpcomingQuarterEarnings />
      </div>
      <EPSSurpriseEstimatesQuarter />
      <Transcripts />
    </div>
  );
}
