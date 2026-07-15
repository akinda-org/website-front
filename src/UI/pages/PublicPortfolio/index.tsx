import { Spin, Typography } from "antd";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePublicPortfolio } from "../../../api/services/portfolio.hooks";
import Table from "../../components/CustomAntdComponents/Table";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import styles from "./index.module.css";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { useAuth } from "../../../api/auth/AuthProvider";
import { getPortfolioColumns } from "../Portfolios/components/PortfolioTableColumns";
import { READY_MADE_PORTFOLIO_HASH } from "../../../constants";
import { usePageSEO } from "../../../components/SEO";

const { Title, Text } = Typography;

export default function PublicPortfolio() {
  const { t } = useTranslation();
  const { hash } = useParams<{ hash: string }>();
  usePageSEO(
    hash === READY_MADE_PORTFOLIO_HASH ? "readyMadePortfolio" : "portfolios",
  );
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const { data, isLoading, error } = usePublicPortfolio(hash, { page, limit });

  const columns = useMemo(
    () =>
      getPortfolioColumns({
        onDeleteStock: () => {},
        showActions: false,
        t,
      }),
    [t],
  );
  const { user } = useAuth();
  const pagination = data?.pagination;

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

  const isReadyMade = hash === READY_MADE_PORTFOLIO_HASH;
  const pageHeading = isReadyMade
    ? t("pages.readyMadePortfolio.pageTitle")
    : data.folder.name;

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.folderTitle}>{pageHeading}</h1>
      </header>
      {data.portfolios && data.portfolios.length > 0 ? (
        <div>
          <Table
            title={() => (
              <h2 className={styles.tableTitle}>
                {isReadyMade
                  ? t("pages.readyMadePortfolio.holdingsTitle")
                  : t("pages.portfolios.holdingsTitle")}
              </h2>
            )}
            bordered
            scroll={{ x: 1000 }}
            columns={columns}
            dataSource={data.portfolios.map((stock) => ({
              ...stock,
              key: stock.id,
            }))}
            pagination={false}
          />
          {pagination && pagination.total_pages > 1 && (
            <CustomPagination
              current={pagination.page}
              total={pagination.total}
              pageSize={pagination.limit}
              onChange={(newPage) => setPage(newPage)}
            />
          )}
        </div>
      ) : (
        <div className={styles.empty}>
          <Text type="secondary">This portfolio is empty.</Text>
        </div>
      )}
    </>
  );
}
