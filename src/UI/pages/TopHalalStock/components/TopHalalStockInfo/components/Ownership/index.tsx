import { MaterialNewsReleases } from "./components/MaterialNewsReleases";
import { Others } from "./components/Others";
import { Financials } from "./components/Financials";
import { RecentFilings } from "./components/RecentFilings";
import styles from "./index.module.css";
import { Proxy } from "./components/Proxy";
import { Ownership as OwnershipTable } from "./components/Ownership";

export default function Ownership() {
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
    </div>
  );
}
