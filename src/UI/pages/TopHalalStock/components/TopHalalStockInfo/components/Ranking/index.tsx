import { AkindaRankingScore } from "./components/AkindaRankingScore";
import styles from "./index.module.css";

export default function Ranking() {
  return (
    <div className={styles.wrapper}>
      <AkindaRankingScore />
    </div>
  );
}
