import { Flex, Spin, Typography } from "antd";
import { useLocation, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  usePortfolioAnalytics,
  usePublicPortfolio,
} from "../../../api/services/portfolio.hooks";
import Table from "../../components/CustomAntdComponents/Table";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import styles from "./index.module.css";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { useAuth } from "../../../api/auth/AuthProvider";
import { READY_MADE_PORTFOLIO_HASH } from "../../../constants";
import { Paths } from "../../../router/paths";
import ChartsBlock from "../Portfolios/ChartsBlock";
import { PortfolioStatsView } from "../Portfolios/components/PortfolioStats";
import { getPortfolioColumns } from "../Portfolios/components/PortfolioTableColumns";

const { Title, Text } = Typography;

const PAGE_SIZE = 10;

export default function PublicPortfolio() {
  const { hash } = useParams<{ hash?: string }>();
  const pathname = useLocation().pathname;
  const effectiveHash =
    pathname === Paths.READY_MADE_PORTFOLIO ? READY_MADE_PORTFOLIO_HASH : hash;
  const { data, isLoading, error } = usePublicPortfolio(effectiveHash);
  const portfolioFolderId = data?.success ? data.folder.id : undefined;
  const {
    data: analyticsResponse,
    isLoading: isAnalyticsLoading,
    isFetching: isAnalyticsFetching,
  } = usePortfolioAnalytics(portfolioFolderId);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [effectiveHash]);

  const columns = useMemo(
    () =>
      getPortfolioColumns({
        onDeleteStock: () => {},
        showActions: false,
      }),
    [],
  );
  const { user } = useAuth();

  const tableRows = useMemo(() => {
    if (!data?.success || !data.portfolios) {
      return [];
    }
    return data.portfolios.map((stock) => ({
      ...stock,
      key: stock.id,
    }));
  }, [data]);

  const total =
    data?.success && data.pagination ? data.pagination.total : tableRows.length;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const currentPage = Math.max(1, Math.min(page, totalPages));

  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return tableRows.slice(start, start + PAGE_SIZE);
  }, [tableRows, currentPage]);

  if (!user) {
    return <LockDisplay />;
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <Title level={3}>Error loading portfolio</Title>
          <Text type="danger">
            {error instanceof Error
              ? error.message
              : "Failed to load portfolio. The link may be invalid or expired."}
          </Text>
        </div>
      </div>
    );
  }

  if (!data || !data.success) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <Title level={3}>Portfolio not found</Title>
          <Text>
            The portfolio you're looking for doesn't exist or is no longer
            available.
          </Text>
        </div>
      </div>
    );
  }

  const isAnalyticsBusy = isAnalyticsLoading || isAnalyticsFetching;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.folderTitle}>{data.folder.name}</h1>
          <span className={styles.folderBadge}>Manual</span>
        </div>
      </header>

      <Flex gap={24} vertical className={styles.page}>
        <PortfolioStatsView
          analyticsData={analyticsResponse?.data}
          isLoading={isAnalyticsBusy}
          totalPositions={total}
        />

        {data.portfolios && data.portfolios.length > 0 ? (
          <div>
            <Table
              bordered
              scroll={{ x: 1000 }}
              columns={columns}
              dataSource={pagedRows}
              pagination={false}
            />
            {totalPages > 1 && (
              <CustomPagination
                current={currentPage}
                total={total}
                onChange={(nextPage) => setPage(nextPage)}
              />
            )}
          </div>
        ) : (
          <div className={styles.emptyTable}>
            <Text type="secondary">This portfolio is empty.</Text>
          </div>
        )}

        <ChartsBlock
          analyticsResponse={analyticsResponse}
          isLoading={isAnalyticsBusy}
        />
      </Flex>
    </div>
  );
}
