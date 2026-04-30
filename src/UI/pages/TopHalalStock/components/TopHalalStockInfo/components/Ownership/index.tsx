import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import type { TabsProps } from "antd";
import { useSecFilingsBySector } from "../../../../../../../api/services/financial-integration.hooks";
import Tabs from "../../../../../../components/CustomAntdComponents/Tabs";
import CustomSelect, {
  type OptionType,
} from "../../../../../../components/CustomSelect/CustomSelect";
import { useIsMobile } from "../../../../../../../hooks/useIsMobile";
import { Financials } from "./components/Financials";
import { MaterialNewsReleases } from "./components/MaterialNewsReleases";
import { Others } from "./components/Others";
import { Ownership as OwnershipTable } from "./components/Ownership";
import { Proxy } from "./components/Proxy";
import { RecentFilings } from "./components/RecentFilings";
import { TopDirectHolders } from "./components/TopDirectHolders";
import { TopFundHolders } from "./components/TopFundHolders";
import styles from "./index.module.css";

export default function Ownership() {
  const { symbol } = useParams();
  const { t } = useTranslation();
  const isMobile = useIsMobile();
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

  // Create options for CustomSelect
  const yearOptions: OptionType[] = useMemo(
    () =>
      years.map((year) => ({
        label: year.toString(),
        value: year.toString(),
      })),
    [years]
  );

  const handleYearChange = (activeKey: string) => {
    setSelectedYear(Number(activeKey));
  };

  const handleYearSelectChange = (value: string | undefined) => {
    if (value) {
      setSelectedYear(Number(value));
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabs}>
        {isMobile ? (
          <CustomSelect
            value={selectedYear.toString()}
            onChange={handleYearSelectChange}
            placeholder={t("pages.topHalal.info.ownership.selectYear")}
            options={yearOptions}
            disabled={isLoading}
          />
        ) : (
          <Tabs
            items={yearTabs}
            activeKey={selectedYear.toString()}
            onChange={handleYearChange}
            loading={isLoading}
          />
        )}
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
      {/* <MSFTStockInstitutionalOwnershipInsiderOwnership /> */}
      <TopDirectHolders symbol={symbol} />
      <TopFundHolders symbol={symbol} />
    </div>
  );
}
