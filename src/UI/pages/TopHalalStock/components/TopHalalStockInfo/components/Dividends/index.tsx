import { DividendPayoutHistory } from "./components/DividendPayoutHistory";
import { DividendSummary } from "./components/DividendSummary";
import { ConsensusDividendEstimates } from "./components/ConsensusDividendEstimates";
import styles from "./index.module.css";
import { DividendChart } from "./components/DividendChart";
import { DividendHistory } from "./components/DividendHistory";
import { PriceDividendHistory } from "./components/PriceDividendHistory";

export default function Dividends() {
  return (
    <div className={styles.wrapper}>
      <DividendSummary />
      <ConsensusDividendEstimates />
      <DividendChart />
      <DividendHistory />
      <PriceDividendHistory />
      <DividendPayoutHistory />
    </div>
  );
}
