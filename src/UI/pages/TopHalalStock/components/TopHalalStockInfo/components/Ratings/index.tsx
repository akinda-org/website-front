import { Forecast } from "./components/Forecast";
import { RecommendetTrends } from "./components/RecommendetTrends/RecommendetTrends";
import styles from "./index.module.css";

export default function Ratings() {
  return (
    <div className={styles.wrapper}>
      <Forecast />
      <RecommendetTrends />
    </div>
  );
}
