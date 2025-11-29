import { AkindaRankingScore } from "./components/AkindaRankingScore";
import { ProfileTable } from "./components/ProfileTable";
import { DividendsTable } from "./components/DividendsTable";
import { IncomeStatementTable } from "./components/IncomeStatementTable";
import { BalanceSheetTable } from "./components/BalanceSheetTable";
import { CashFlowTable } from "./components/CashFlowTable";
import { AnnualizedReturnTable } from "./components/AnnualizedReturnTable";
import styles from "./index.module.css";
import { useAuth } from "../../../../../../../api/auth/AuthProvider";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";

export default function Peers() {
  const { user } = useAuth();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={styles.wrapper}>
      <ProfileTable />
      <AkindaRankingScore />
      <AnnualizedReturnTable />
      <DividendsTable />
      <IncomeStatementTable />
      <BalanceSheetTable />
      <CashFlowTable />
    </div>
  );
}
