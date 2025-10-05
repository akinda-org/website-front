import { AmazonCharts, AkindaRankingScore } from "./component";
import styles from "./index.module.css";

export default function Summary() {
  return (
    <div className={styles.container}>
      <AmazonCharts />
      <AkindaRankingScore />
    </div>
  );
}
