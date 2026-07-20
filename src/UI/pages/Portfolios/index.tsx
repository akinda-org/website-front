import React from "react";
import { useTranslation } from "react-i18next";
import { ReloadOutlined } from "@ant-design/icons";
import { App, Flex } from "antd";
import Table from "../../components/CustomAntdComponents/Table";
import { Button } from "../../components/CustomAntdComponents/Button";
import { CustomPagination } from "../../components/CustomPagination/CustomPagination";
import { AddSymbolModal } from "./AddSymbolModal";
import ChartsBlock from "./ChartsBlock";
import { ConnectBrokerModal } from "./ConnectBrokerModal";
import { BrokerSyncingState } from "./components/BrokerSyncingState";
import { EmptyPortfolioState } from "./components/EmptyPortfolioState";
import { EmptyStocksState } from "./components/EmptyStocksState/EmptyStocksState";
import { PortfolioStats } from "./components/PortfolioStats";
import { getPortfolioColumns } from "./components/PortfolioTableColumns";
import { MobileStockList } from "./components/MobileStockList";
import { PortfoliosProvider, usePortfoliosContext } from "./Portfolios.context";
import { TopBlockPortfolios } from "./TopBlockPortfolios";
import { LoadingSpinner } from "../../../router/router";
import { usePortfolioAnalytics } from "../../../api/services/portfolio.hooks";
import {
  useRefreshSnaptradeAccount,
  useSnaptradeAccountHoldings,
} from "../../../api/services/financial-integration.hooks";
import { useAuth } from "../../../api/auth/hooks";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import type { PortfolioStock } from "../../../api/services/portfolio.type";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { usePageSEO } from "../../../components/SEO";
import { PageTitle } from "../../components/PageTitle/PageTitle";

const PortfoliosContent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { message } = App.useApp();
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = React.useState(false);
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const {
    isEmpty,
    stocks,
    stocksPagination,
    stocksQuery,
    setStocksQuery,
    isStocksLoading,
    isStocksFetching,
    deleteStock,
    isLoading: isPortfoliosLoading,
    selectedPortfolioId,
    selectedAccountId,
    activeSelectionType,
    currentAccount,
  } = usePortfoliosContext();
  const isBrokerAccountActive = activeSelectionType === "account";

  const {
    data: analyticsResponse,
    isLoading: isAnalyticsLoading,
    isFetching: isAnalyticsFetching,
  } = usePortfolioAnalytics(
    isBrokerAccountActive ? undefined : selectedPortfolioId,
  );
  const {
    data: accountHoldingsResponse,
    isLoading: isAccountHoldingsLoading,
    isFetching: isAccountHoldingsFetching,
  } = useSnaptradeAccountHoldings(selectedAccountId, {
    enabled: isBrokerAccountActive,
  });
  const {
    mutate: refreshSnaptradeAccount,
    isPending: isRefreshingAccount,
  } = useRefreshSnaptradeAccount({
    onSuccess: () => {
      message.success(t("pages.portfolios.brokerRefresh.success"));
    },
    onError: () => {
      message.error(t("pages.portfolios.brokerRefresh.error"));
    },
  });

  const columns = React.useMemo(
    () =>
      getPortfolioColumns({
        onDeleteStock: deleteStock,
        showActions: !isBrokerAccountActive,
        t,
      }),
    [deleteStock, isBrokerAccountActive, t, i18n.language],
  );

  const accountHoldings = React.useMemo<PortfolioStock[]>(
    () =>
      (accountHoldingsResponse?.data ?? []).map((holding) => ({
        id: holding.id,
        folder_id: "",
        ticker: holding.ticker,
        company: holding.company,
        sector: holding.sector,
        analyst_rating: "",
        price: holding.price,
        current_price: holding.current_price,
        change: holding.change,
        quantity: holding.quantity,
        value: holding.value,
        target_price: undefined,
        halal_status: holding.halal_status,
        ranking: undefined,
        // Prefer backend logo when present; the shared portfolio renderers
        // fall back to a ticker-based logo so broker holdings get the same
        // company logos as manual portfolio rows.
        logoURL: holding.logoURL,
        added_at: "",
        created_at: "",
        updated_at: "",
        user_id: holding.user_id,
      })),
    [accountHoldingsResponse],
  );

  const tableData = isBrokerAccountActive ? accountHoldings : stocks;
  const isTableLoading = isBrokerAccountActive
    ? isAccountHoldingsLoading || isAccountHoldingsFetching
    : isStocksLoading || isStocksFetching;

  const pageSize = stocksPagination?.limit || stocksQuery.limit || 10;
  const totalPages = stocksPagination
    ? stocksPagination.total_pages ?? Math.ceil(stocksPagination.total / pageSize)
    : 0;
  const pagination = stocksPagination
    ? {
        current: stocksPagination.page,
        pageSize,
        total: stocksPagination.total,
      }
    : undefined;
  const isStocksEmpty = !isTableLoading && tableData.length === 0;

  const handleRefreshBrokerAccount = React.useCallback(() => {
    if (!selectedAccountId) {
      return;
    }
    refreshSnaptradeAccount(selectedAccountId);
  }, [refreshSnaptradeAccount, selectedAccountId]);

  const handleTableChange = (paginationConfig: {
    current?: number;
    pageSize?: number;
  }) => {
    const { current = 1, pageSize = stocksQuery.limit ?? 10 } =
      paginationConfig;
    setStocksQuery((prev) => ({
      ...prev,
      page: current,
      limit: pageSize,
    }));
  };

  const brokerRefreshButton = isBrokerAccountActive ? (
    <Flex justify="flex-end">
      <Button
        type="default"
        size="large"
        icon={<ReloadOutlined spin={isRefreshingAccount} />}
        onClick={handleRefreshBrokerAccount}
        loading={isRefreshingAccount}
        disabled={!selectedAccountId}
      >
        {t("pages.portfolios.brokerRefresh.button")}
      </Button>
    </Flex>
  ) : null;

  if (!user) {
    return <LockDisplay />;
  }

  if (isPortfoliosLoading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <PageTitle withoutMb>{t("pages.portfolios.pageTitle")}</PageTitle>
      <TopBlockPortfolios onAddSymbol={() => setIsAddSymbolModalOpen(true)} />
      <>
        {isEmpty ? (
          <EmptyPortfolioState />
        ) : (
          <Flex vertical gap={isMobile ? 16 : 24}>
            {!isBrokerAccountActive && (
              <PortfolioStats
                analyticsData={analyticsResponse?.data}
                isLoading={isAnalyticsLoading || isAnalyticsFetching}
              />
            )}
            {isStocksEmpty ? (
              isBrokerAccountActive ? (
                <BrokerSyncingState
                  brokerName={currentAccount?.name}
                  onRefresh={handleRefreshBrokerAccount}
                  isRefreshing={isRefreshingAccount}
                />
              ) : (
                <EmptyStocksState
                  onAddSymbol={() => setIsAddSymbolModalOpen(true)}
                />
              )
            ) : isMobile ? (
              <Flex vertical gap={16}>
                <MobileStockList
                  stocks={tableData}
                  isLoading={isTableLoading}
                  showActions={!isBrokerAccountActive}
                  onDeleteStock={deleteStock}
                  pagination={
                    !isBrokerAccountActive && pagination
                      ? {
                          current: pagination.current,
                          total: pagination.total,
                          pageSize: pagination.pageSize,
                        }
                      : undefined
                  }
                  onPageChange={(page) => handleTableChange({ current: page })}
                />
                {brokerRefreshButton}
              </Flex>
            ) : (
              <Flex vertical gap={16}>
                <Table
                  bordered
                  scroll={{ x: 1000 }}
                  columns={columns}
                  dataSource={tableData.map((stock) => ({
                    ...stock,
                    key: stock.id,
                  }))}
                  loading={isTableLoading}
                  pagination={false}
                />
                {!isBrokerAccountActive && pagination && totalPages > 1 && (
                  <CustomPagination
                    current={pagination.current}
                    total={pagination.total}
                    pageSize={pagination.pageSize}
                    onChange={(page) => handleTableChange({ current: page })}
                  />
                )}
                {brokerRefreshButton}
              </Flex>
            )}
            {!isBrokerAccountActive && (
              <ChartsBlock
                analyticsResponse={analyticsResponse}
                isLoading={isAnalyticsLoading || isAnalyticsFetching}
              />
            )}
          </Flex>
        )}
      </>
      <AddSymbolModal
        isAddSymbolModalOpen={isAddSymbolModalOpen}
        setIsAddSymbolModalOpen={setIsAddSymbolModalOpen}
      />
      <ConnectBrokerModal />
    </>
  );
};

export default function Portfolios() {
  usePageSEO("myPortfolio");

  return (
    <PortfoliosProvider>
      <PortfoliosContent />
    </PortfoliosProvider>
  );
}
