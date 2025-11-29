import { Flex } from "antd";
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
      <Flex justify="stretch" gap={24}>
        <Flex flex={"1 1 50%"} style={{ flexDirection: "column" }} gap={24}>
          <ProfitabilityTable />
          <GFValueTable />
          <GrowthTable />
        </Flex>
        <Flex flex={"1 1 50%"} style={{ flexDirection: "column" }} gap={24}>
          <LiquidityTable />
          <FinancialStrengthTable />
          <MomentumTable />
          <DividendTable />
        </Flex>
      </Flex>
    </div>
  );
}
