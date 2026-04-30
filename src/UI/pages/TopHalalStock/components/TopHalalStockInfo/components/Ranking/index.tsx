import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { ProfitabilityTable } from "./components/ProfitabilityTable";
import { LiquidityTable } from "./components/LiquidityTable";
import { GFValueTable } from "./components/GFValueTable";
import { FinancialStrengthTable } from "./components/FinancialStrengthTable";
import { GrowthTable } from "./components/GrowthTable";
import { MomentumTable } from "./components/MomentumTable";
import { DividendTable } from "./components/DividendTable";
import { AkindaRankingScore } from "./components/AkindaRankingScore";
import styles from "./index.module.css";

export default function Ranking() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const tabType = "akinda_ranking";
  const { data, isLoading, error } = useTrackTabAccess(tabType, symbol);

  const token = (data?.data as Record<string, unknown>)?.token ?? data?.data;
  const tabAccessToken = typeof token === "string" ? token : undefined;
  const showLockDisplay = error ? is402Error(error) : false;

  if (!user) {
    return <LockDisplay />;
  }

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isLoading) {
    return (
      <div className={styles.wrapper} style={{ minHeight: "400px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "40px",
            color: "var(--app-text-heading)",
          }}
        >
          {t("pages.common.loading")}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <AkindaRankingScore tabAccessToken={tabAccessToken} />
      <div className={styles.separateTwoContainer}>
        <div>
          <ProfitabilityTable tabAccessToken={tabAccessToken} />
          <GFValueTable tabAccessToken={tabAccessToken} />
          <GrowthTable tabAccessToken={tabAccessToken} />
        </div>
        <div>
          <LiquidityTable tabAccessToken={tabAccessToken} />
          <FinancialStrengthTable tabAccessToken={tabAccessToken} />
          <MomentumTable tabAccessToken={tabAccessToken} />
          <DividendTable tabAccessToken={tabAccessToken} />
        </div>
      </div>
    </div>
  );
}
