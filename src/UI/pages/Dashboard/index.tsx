import React from "react";
import { Flex } from "antd";
import { DashboardStatsGrid } from "./components/DashboardStatsGrid";
import { WebsiteAnalytics } from "./components/WebsiteAnalytics";
import { Subscriptions } from "./components/Subscriptions";
import { Portfolios } from "./components/Portfolios";
import { DashboardFilter } from "../../components/DashboardFilter";
import { useDashboardStats } from "../../../api/services/dashboard.hooks";
import { useQueryStates, parseAsString } from "nuqs";
import styles from "./index.module.css";

const DashboardPage: React.FC = () => {
  // Get filter state from URL using nuqs
  const [filterState] = useQueryStates({
    filter: parseAsString.withDefault("month"),
    start_date: parseAsString,
    end_date: parseAsString,
  });

  // Fetch dashboard stats with current filters
  const { data, isLoading, error } = useDashboardStats({
    filter: filterState.filter as any,
    start_date: filterState.start_date || undefined,
    end_date: filterState.end_date || undefined,
  });

  return (
    <div className={styles.container}>
      <Flex align="center" justify="space-between" wrap>
        <h1 className={styles.title}>Dashboard</h1>
        <DashboardFilter />
      </Flex>

      {isLoading && <div className={styles.loading}>Loading dashboard data...</div>}
      
      {error && (
        <div className={styles.error}>
          Error loading dashboard data. Please try again.
        </div>
      )}

      {data?.data && (
        <>
          <DashboardStatsGrid stats={data.data} />
          <WebsiteAnalytics stats={data.data} />
          <Subscriptions stats={data.data} />
          <Portfolios stats={data.data} />
        </>
      )}
    </div>
  );
};

export default DashboardPage;
