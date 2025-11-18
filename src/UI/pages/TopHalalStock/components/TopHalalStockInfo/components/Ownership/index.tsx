import { useState, useMemo } from "react";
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
import Tabs from "../../../../../../components/CustomAntdComponents/Tabs";
import { useSecFilingsBySector } from "../../../../../../../api/services/financial-integration.hooks";
import type { TabsProps } from "antd";

export default function Ownership() {
  const { symbol } = useParams();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  // Generate years from current year - 5 to current year
  const years = useMemo(() => {
    const yearsList: number[] = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      yearsList.push(i);
    }
    return yearsList;
  }, [currentYear]);

  // Fetch SEC filings data
  const { data: secFilingsData, isLoading } = useSecFilingsBySector({
    ticker: symbol || "",
    year: selectedYear,
  });

  // Create tabs for years
  const yearTabs: TabsProps["items"] = useMemo(
    () =>
      years.map((year) => ({
        key: year.toString(),
        label: year.toString(),
      })),
    [years]
  );

  const handleYearChange = (activeKey: string) => {
    setSelectedYear(Number(activeKey));
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabs}>
        <Tabs
          items={yearTabs}
          activeKey={selectedYear.toString()}
          onChange={handleYearChange}
          loading={isLoading}
        />
      </div>
      <div className={styles.separateTwoContainer}>
        <div className={styles.tableColumn}>
          <RecentFilings
            data={secFilingsData?.data?.financials || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
          <OwnershipTable
            data={secFilingsData?.data?.ownership || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
          <Proxy
            data={secFilingsData?.data?.proxy || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
        </div>
        <div className={styles.tableColumn}>
          <Financials
            data={secFilingsData?.data?.financials || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
          <MaterialNewsReleases
            data={secFilingsData?.data?.material_news_releases || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
          <Others
            data={secFilingsData?.data?.others || []}
            currentPrice={secFilingsData?.data?.currentPrice || 0}
            loading={isLoading}
          />
        </div>
      </div>
      <div className={styles.separateTwoContainer}></div>
      <div className={styles.separateTwoContainer}></div>
      <MSFTStockInstitutionalOwnershipInsiderOwnership />
      <TopDirectHolders symbol={symbol} />
      <TopFundHolders symbol={symbol} />
    </div>
  );
}
