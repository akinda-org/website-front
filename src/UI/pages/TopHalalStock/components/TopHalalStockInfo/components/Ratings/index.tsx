import { useParams } from "react-router-dom";
import { AmazonStockForecast } from "./components/AmazonStockForecast";
import { RatingHistory } from "./components/RatingHistory";
import { RecommendetTrends } from "./components/RecommendetTrends/RecommendetTrends";
import styles from "./index.module.css";

export default function Ratings() {
  const { symbol } = useParams();
  return (
    <div className={styles.wrapper}>
      <AmazonStockForecast />
      <RecommendetTrends />
      <RatingHistory symbol={symbol} />
    </div>
  );
}
