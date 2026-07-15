import { Flex } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useDashboardPurchases } from "../../../api/services/dashboard.hooks";
import type { DashboardPurchaseRow } from "../../../api/services/dashboard.type";
import {
  formatPurchaseCurrency,
  isActiveSubscriptionStatus,
  sumPurchaseAmounts,
  sumPurchaseOriginalPrices,
} from "../../../api/services/dashboard.purchases.normalize";
import Table from "../../components/CustomAntdComponents/Table";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { StatusTagTableValue } from "../../components/TableValues/StatusTagTableValue/StatusTagTableValue";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { FinanceStatisticCard } from "./FinanceStatisticCard/FinanceStatisticCard";
import { FinanceTableTitle } from "./FinanceTableTitle";
import styles from "./index.module.css";

const DEFAULT_PAGE_SIZE = 20;
const MAX_STATS_FETCH = 5000;

function formatPercent(value: number): string {
  const rounded = Math.abs(value).toLocaleString(undefined, {
    maximumFractionDigits: 1,
  });
  return `${rounded}%`;
}

function formatPurchaseTime(value: string | null): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("MMM DD, YYYY HH:mm") : value;
}

function Finance() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string | undefined>();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue.trim());
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchValue]);

  const purchaseQuery = {
    filter: debouncedSearch || undefined,
    method: paymentMethod,
  };

  const { data, isLoading, error } = useDashboardPurchases({
    page: currentPage,
    limit: pageSize,
    ...purchaseQuery,
  });

  const totalRecords = data?.pagination.total ?? 0;
  const needsFullStatsFetch = totalRecords > pageSize;

  const { data: allPurchasesData } = useDashboardPurchases(
    {
      page: 1,
      limit: Math.min(totalRecords, MAX_STATS_FETCH),
      ...purchaseQuery,
    },
    {
      enabled: needsFullStatsFetch && totalRecords > 0 && !isLoading,
    },
  );

  const statsItems = useMemo(() => {
    if (needsFullStatsFetch) {
      return allPurchasesData?.items ?? [];
    }
    return data?.items ?? [];
  }, [allPurchasesData?.items, data?.items, needsFullStatsFetch]);

  const totalRevenue = sumPurchaseAmounts(statsItems);
  const potentialSales = sumPurchaseOriginalPrices(statsItems);

  const columns: ColumnsType<DashboardPurchaseRow> = [
    {
      title: "User name",
      key: "userName",
      width: 280,
      ellipsis: false,
      onCell: () => ({
        style: { whiteSpace: "normal", verticalAlign: "middle" },
      }),
      render: (_: unknown, record: DashboardPurchaseRow) => {
        const displayEmail = record.userEmail || record.email;
        return (
          <div className={styles.userCell}>
            <span className={styles.userName}>{record.userName || "—"}</span>
            {displayEmail ? (
              <span className={styles.userEmail}>{displayEmail}</span>
            ) : null}
          </div>
        );
      },
    },
    {
      title: "Plan name",
      dataIndex: "planName",
      key: "planName",
      width: 150,
      ellipsis: true,
      render: (planName: string) => (
        <TextTableValue text={planName || "—"} />
      ),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: 110,
      render: (amount: number) => (
        <TextTableValue text={formatPurchaseCurrency(amount)} />
      ),
    },
    {
      title: "Original price",
      dataIndex: "originalPrice",
      key: "originalPrice",
      width: 120,
      render: (originalPrice: number) => (
        <TextTableValue text={formatPurchaseCurrency(originalPrice)} />
      ),
    },
    {
      title: "Discount amount",
      dataIndex: "discountAmount",
      key: "discountAmount",
      width: 130,
      render: (discountAmount: number) => (
        <TextTableValue text={formatPurchaseCurrency(discountAmount)} />
      ),
    },
    {
      title: "Subscription status",
      dataIndex: "subscriptionStatus",
      key: "subscriptionStatus",
      width: 160,
      render: (subscriptionStatus: string) => (
        <StatusTagTableValue
          isActive={isActiveSubscriptionStatus(subscriptionStatus)}
          activeText={subscriptionStatus || "active"}
          inactiveText={subscriptionStatus || "inactive"}
        />
      ),
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      width: 170,
      render: (time: string | null) => (
        <TextTableValue text={formatPurchaseTime(time)} />
      ),
    },
  ];

  if (error) {
    return (
      <div>Error loading finance data: {(error as Error).message}</div>
    );
  }

  const summary = data?.summary;
  const tableData =
    data?.items.map((item) => ({
      ...item,
      key: item.id,
    })) ?? [];

  return (
    <>
      <PageTitle>Finance</PageTitle>
      <Flex
        wrap
        gap="24px"
        style={{ marginBottom: "32px" }}
        justify="space-between"
      >
        <FinanceStatisticCard
          title="Total Revenue"
          amount={formatPurchaseCurrency(totalRevenue)}
          tag={(summary?.revenueChangePercent ?? 0) >= 0 ? "up" : "down"}
          tagText={formatPercent(summary?.revenueChangePercent ?? 0)}
        />
        <FinanceStatisticCard
          title="Potential Sales"
          amount={formatPurchaseCurrency(potentialSales)}
          tag={(summary?.potentialSalesChangePercent ?? 0) >= 0 ? "up" : "down"}
          tagText={formatPercent(summary?.potentialSalesChangePercent ?? 0)}
        />
        <FinanceStatisticCard
          title="Successful Payments"
          amount={String(summary?.successfulTransactions ?? 0)}
          tag={(summary?.successfulChangePercent ?? 0) >= 0 ? "up" : "down"}
          tagText={formatPercent(summary?.successfulChangePercent ?? 0)}
        />
        <FinanceStatisticCard
          title="Failed Payments"
          amount={String(summary?.failedTransactions ?? 0)}
          tag={(summary?.failedChangePercent ?? 0) >= 0 ? "up" : "down"}
          tagText={formatPercent(summary?.failedChangePercent ?? 0)}
        />
      </Flex>
      <Table
        bordered
        scroll={{ x: 1100 }}
        columns={columns}
        dataSource={tableData}
        loading={isLoading}
        title={() => (
          <FinanceTableTitle
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={(value) => {
              setPaymentMethod(value);
              setCurrentPage(1);
            }}
          />
        )}
        pagination={{
          current: currentPage,
          pageSize,
          total: data?.pagination.total ?? 0,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} payments`,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size || DEFAULT_PAGE_SIZE);
          },
        }}
      />
    </>
  );
}

export default Finance;
