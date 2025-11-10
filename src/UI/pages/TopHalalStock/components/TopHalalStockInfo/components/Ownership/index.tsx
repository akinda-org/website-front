import { useParams } from "react-router-dom";

import { MaterialNewsReleases } from "./components/MaterialNewsReleases";
import { Others } from "./components/Others";
import { Financials } from "./components/Financials";
import { RecentFilings } from "./components/RecentFilings";
import styles from "./index.module.css";
import { Proxy } from "./components/Proxy";
import { Ownership as OwnershipTable } from "./components/Ownership";
import { TopFundHolders } from "./components/TopFundHolders";
import { MSFTStockInstitutionalOwnershipInsiderOwnership } from "./components/MSFTStockInstitutionalOwnershipInsiderOwnership";
import { TopDirectHolders } from "./components/TopDirectHolders";

export default function Ownership() {
  const { symbol } = useParams();

  return (
    <div className={styles.wrapper}>
      <div className={styles.separateTwoContainer}>
        <RecentFilings />
        <Financials />
      </div>
      <div className={styles.separateTwoContainer}>
        <OwnershipTable />
        <MaterialNewsReleases />
      </div>
      <div className={styles.separateTwoContainer}>
        <Proxy />
        <Others />
      </div>
      <MSFTStockInstitutionalOwnershipInsiderOwnership />
      <TopDirectHolders symbol={symbol} />
      <TopFundHolders symbol={symbol} />
    </div>
  );
}
