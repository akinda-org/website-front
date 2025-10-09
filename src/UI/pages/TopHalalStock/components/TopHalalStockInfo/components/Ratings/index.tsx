import { AmazonStockForecast } from "./components/AmazonStockForecast";
import { RatingHistory } from "./components/RatingHistory";
import { RecommendetTrends } from "./components/RecommendetTrends/RecommendetTrends";
import styles from "./index.module.css";

export default function Ratings() {
  return (
    <div className={styles.wrapper}>
      <AmazonStockForecast />
      <RecommendetTrends />
      <RatingHistory />
    </div>
  );
}
