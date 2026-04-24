import type { TFunction } from "i18next";
import React, { useState } from "react";
import { App, Card, Spin, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { useAuth } from "../../../../api/auth/AuthProvider";
import {
  usePricingPlanHistory,
  useCancelPricingPlan,
  usePaymentInfo,
} from "../../../../api/services/pricing-plan.hooks";
import type { PricingPlanHistoryItem } from "../../../../api/services/pricing-plan.type";
import dayjs from "dayjs";
import type { ColumnsType } from "antd/es/table";
import { PaymentInfoCards } from "./PaymentInfoCards";
import Table from "../../../components/CustomAntdComponents/Table";
import { BaseModal } from "../../../components/CustomAntdComponents/BaseModal/BaseModal";
import { Button } from "../../../components/CustomAntdComponents/Button";

const useStyles = createUseStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    marginBottom: "24px",
  },
  card: {
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    background: "var(--app-surface)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    paddingBottom: "16px",
    borderBottom: "1px solid var(--app-border)",
  },
  title: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "18px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "28px",
  },
  subscriptionCard: {
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    background: "var(--app-surface)",
    padding: "24px",
  },
  subscriptionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },
  planInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  planName: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "20px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "30px",
  },
  planDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "16px",
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid var(--app-bg)",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  detailLabel: {
    color: "var(--app-text-muted)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "20px",
  },
  detailValue: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "20px",
  },
  activeTag: {
    backgroundColor: "#ECFDF3",
    color: "#027A48",
    border: "none",
    borderRadius: "6px",
    padding: "4px 12px",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
  },
  inactiveTag: {
    backgroundColor: "#FEF3F2",
    color: "#B42318",
    border: "none",
    borderRadius: "6px",
    padding: "4px 12px",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
  },
  historySection: {
    marginTop: "24px",
  },
  historyTitle: {
    color: "var(--app-text-heading)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "24px",
    padding: "12px 20px",
  },
  emptyState: {
    textAlign: "center",
    padding: "48px 24px",
    color: "var(--app-text-muted)",
  },
  emptyTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "var(--app-text-heading)",
    marginBottom: "8px",
  },
  emptyDescription: {
    fontSize: "14px",
    color: "var(--app-text-muted)",
  },
  actionTag: {
    borderRadius: "6px",
    padding: "4px 12px",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    border: "none",
  },
});

function formatHistoryAction(action: string, t: TFunction) {
  const map: Record<string, string> = {
    activated: "pages.subscriptions.historyActions.activated",
    renewed: "pages.subscriptions.historyActions.renewed",
    cancelled: "pages.subscriptions.historyActions.cancelled",
  };
  const key = map[action];
  return key ? t(key) : action;
}

export const UserSubscriptionInfo = () => {
  const { t } = useTranslation();
  const classes = useStyles();
  const { message } = App.useApp();
  const { user } = useAuth();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Get user subscription history and payment info
  const { data: historyResponse, isLoading: isLoadingHistory } =
    usePricingPlanHistory({
      user_id: user?.id || user?.user?.id,
      page: currentPage,
      limit: pageSize,
    });

  const { data: paymentInfo, isLoading: isLoadingPaymentInfo } =
    usePaymentInfo();

  const cancelPlanMutation = useCancelPricingPlan();

  const history = historyResponse?.data?.history || [];

  const handleCancelSubscription = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (!user?.id && !user?.user?.id) {
      message.error(t("pages.subscriptions.messages.userIdMissing"));
      return;
    }

    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelPlanMutation.mutateAsync({
        user_id: user?.id || user?.user?.id || "",
      });
      message.success(t("pages.subscriptions.messages.cancelledSuccess"));
      setIsCancelModalOpen(false);
    } catch {
      // Error is handled by the mutation hook
    }
  };

  const handleCancelModalClose = () => {
    setIsCancelModalOpen(false);
  };

  const columns: ColumnsType<PricingPlanHistoryItem> = [
    {
      title: t("pages.subscriptions.table.plan"),
      dataIndex: "pricing_plan_name",
      key: "pricing_plan_name",
      render: (name: string, record: PricingPlanHistoryItem) => (
        <div>
          <div
            style={{
              fontWeight: 600,
              color: "var(--app-text-heading)",
              fontSize: "14px",
              lineHeight: "20px",
            }}
          >
            {name}
          </div>
          {record.previous_pricing_plan_name && (
            <div
              style={{
                fontSize: "12px",
                color: "var(--app-text-muted)",
                marginTop: "4px",
              }}
            >
              {t("pages.subscriptions.table.fromPlan", {
                name: record.previous_pricing_plan_name,
              })}
            </div>
          )}
        </div>
      ),
    },
    {
      title: t("pages.subscriptions.table.action"),
      dataIndex: "action",
      key: "action",
      render: (action: string) => (
        <Tag
          className={classes.actionTag}
          style={{
            backgroundColor:
              action === "activated" || action === "renewed"
                ? "#ECFDF3"
                : action === "cancelled"
                  ? "#FEF3F2"
                  : "var(--app-bg)",
            color:
              action === "activated" || action === "renewed"
                ? "#027A48"
                : action === "cancelled"
                  ? "#B42318"
                  : "var(--app-text-muted)",
          }}
        >
          {formatHistoryAction(action, t)}
        </Tag>
      ),
    },
    {
      title: t("pages.subscriptions.table.status"),
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive: boolean) => (
        <Tag className={isActive ? classes.activeTag : classes.inactiveTag}>
          {isActive
            ? t("pages.subscriptions.table.active")
            : t("pages.subscriptions.table.inactive")}
        </Tag>
      ),
    },
    {
      title: "Date",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => (
        <span style={{ color: "var(--app-text)", fontSize: "14px" }}>
          {dayjs(date).format("MMM DD, YYYY")}
        </span>
      ),
    },
  ];

  if (isLoadingHistory || isLoadingPaymentInfo) {
    return (
      <div className={classes.container}>
        <Card className={classes.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "32px",
            }}
          >
            <Spin size="large" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      {paymentInfo && (
        <PaymentInfoCards
          paymentInfo={paymentInfo}
          onCancelSubscription={handleCancelSubscription}
        />
      )}

      {history.length > 0 && (
        <div className={classes.historySection}>
          <Table
            bordered
            scroll={{ x: 600 }}
            columns={columns}
            dataSource={history}
            rowKey="id"
            loading={isLoadingHistory}
            title={() => (
              <div className={classes.historyTitle}>
                {t("pages.subscriptions.billingHistory")}
              </div>
            )}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: historyResponse?.data?.total || history.length,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                t("pages.subscriptions.paginationTotal", {
                  from: range[0],
                  to: range[1],
                  total,
                }),
              onChange: (page, size) => {
                setCurrentPage(page);
                setPageSize(size || 10);
              },
              onShowSizeChange: (_, size) => {
                setPageSize(size);
                setCurrentPage(1);
              },
            }}
          />
        </div>
      )}

      <BaseModal
        open={isCancelModalOpen}
        onCancel={handleCancelModalClose}
        title={t("pages.subscriptions.cancelModal.title")}
        subtitle={t("pages.subscriptions.cancelModal.subtitle")}
        width={480}
        loading={cancelPlanMutation.isPending}
        footer={
          <div
            style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
          >
            <Button
              onClick={handleCancelModalClose}
              disabled={cancelPlanMutation.isPending}
            >
              {t("pages.subscriptions.cancelModal.keep")}
            </Button>
            <Button
              type="primary"
              danger
              onClick={handleConfirmCancel}
              loading={cancelPlanMutation.isPending}
            >
              {t("pages.subscriptions.cancelModal.confirm")}
            </Button>
          </div>
        }
      >
        <div style={{ padding: "24px 0" }}>
          <p
            style={{
              color: "#535862",
              fontSize: "14px",
              lineHeight: "20px",
              margin: 0,
            }}
          >
            {t("pages.subscriptions.cancelModal.footerNote")}
          </p>
        </div>
      </BaseModal>
    </div>
  );
};
