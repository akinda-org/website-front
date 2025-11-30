import { DividendPayoutHistory } from "./components/DividendPayoutHistory";
import { DividendSummary } from "./components/DividendSummary";
import styles from "./index.module.css";
import { DividendHistory } from "./components/DividendHistory";
import { PriceDividendHistory } from "./components/PriceDividendHistory";
import { useParams } from "react-router-dom";

export default function Dividends() {
  const { symbol } = useParams();
  return (
    <div className={styles.wrapper}>
      <DividendSummary symbol={symbol} />
      {/* <ConsensusDividendEstimates symbol={symbol} /> */}
      {/* <DividendChart symbol={symbol} /> */}
      <DividendHistory symbol={symbol} />
      <PriceDividendHistory symbol={symbol} />
      <DividendPayoutHistory symbol={symbol} />
    </div>
  );
}
