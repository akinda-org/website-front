import { AkindaRankingScore } from "./components/AkindaRankingScore";
import { ProfileTable } from "./components/ProfileTable";
import { DividendsTable } from "./components/DividendsTable";
import { IncomeStatementTable } from "./components/IncomeStatementTable";
import { BalanceSheetTable } from "./components/BalanceSheetTable";
import { CashFlowTable } from "./components/CashFlowTable";
import { RatingTable } from "./components/RatingTable";
import styles from "./index.module.css";

export default function Peers() {
  return (
    <div className={styles.wrapper}>
      <ProfileTable />
      <AkindaRankingScore />
      <RatingTable />
      <DividendsTable />
      <IncomeStatementTable />
      <BalanceSheetTable />
      <CashFlowTable />
    </div>
  );
}
