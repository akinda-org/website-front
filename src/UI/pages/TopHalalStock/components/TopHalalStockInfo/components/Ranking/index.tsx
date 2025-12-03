import { ProfitabilityTable } from "./components/ProfitabilityTable";
import { LiquidityTable } from "./components/LiquidityTable";
import { GFValueTable } from "./components/GFValueTable";
import { FinancialStrengthTable } from "./components/FinancialStrengthTable";
import { GrowthTable } from "./components/GrowthTable";
import { MomentumTable } from "./components/MomentumTable";
import { DividendTable } from "./components/DividendTable";
import styles from "./index.module.css";
import { AkindaRankingScore } from "./components/AkindaRankingScore";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";

export default function Ranking() {
  const { user } = useAuth();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={styles.wrapper}>
      <AkindaRankingScore />
      <div className={styles.separateTwoContainer}>
        <div>
          <ProfitabilityTable />
          <GFValueTable />
          <GrowthTable />
        </div>
        <div>
          <LiquidityTable />
          <FinancialStrengthTable />
          <MomentumTable />
          <DividendTable />
        </div>
      </div>
    </div>
  );
}
