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

export default function Ranking() {
  return (
    <div className={styles.wrapper}>
      <AkindaRankingScore />
      <Flex gap={24}>
        <Flex style={{ flexDirection: "column" }} gap={24}>
          <ProfitabilityTable />
          <GFValueTable />
          <GrowthTable />
        </Flex>
        <Flex style={{ flexDirection: "column" }} gap={24}>
          <LiquidityTable />
          <FinancialStrengthTable />
          <MomentumTable />
          <DividendTable />
        </Flex>
      </Flex>
    </div>
  );
}
