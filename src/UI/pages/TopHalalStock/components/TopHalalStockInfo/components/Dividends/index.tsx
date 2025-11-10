import { DividendPayoutHistory } from "./components/DividendPayoutHistory";
import { DividendSummary } from "./components/DividendSummary";
import { ConsensusDividendEstimates } from "./components/ConsensusDividendEstimates";
import styles from "./index.module.css";
import { DividendChart } from "./components/DividendChart";
import { DividendHistory } from "./components/DividendHistory";
import { PriceDividendHistory } from "./components/PriceDividendHistory";
import { useParams } from "react-router-dom";

export default function Dividends() {
  const { symbol } = useParams();
  return (
    <div className={styles.wrapper}>
      <DividendSummary symbol={symbol} />
      <ConsensusDividendEstimates symbol={symbol} />
      <DividendChart symbol={symbol} />
      <DividendHistory />
      <PriceDividendHistory />
      <DividendPayoutHistory symbol={symbol} />
    </div>
  );
}
