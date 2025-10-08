import { AkindaRankingScore } from "./components/AkindaRankingScore";
import { ProfileTable } from "./components/ProfileTable";
import styles from "./index.module.css";

export default function Peers() {
  return (
    <div className={styles.wrapper}>
      <ProfileTable />
      <AkindaRankingScore />
    </div>
  );
}
