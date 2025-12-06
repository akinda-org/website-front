import { useParams } from "react-router-dom";
import { RatingHistory } from "./components/RatingHistory";
import { RecommendetTrends } from "./components/RecommendetTrends/RecommendetTrends";
import styles from "./index.module.css";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { AmazonStockForecast } from "./components/AmazonStockForecast";

export default function Ratings() {
  const { user } = useAuth();
  const { symbol } = useParams();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={styles.wrapper}>
      <AmazonStockForecast />
      <RecommendetTrends />
      <RatingHistory symbol={symbol} />
    </div>
  );
}
