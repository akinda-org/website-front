import React, { useState } from "react";
import { App, Card, Spin, Tag } from "antd";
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
    border: "1px solid #E9EAEB",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    paddingBottom: "16px",
    borderBottom: "1px solid #E9EAEB",
  },
  title: {
    color: "#181D27",
    fontFamily: "Inter",
    fontSize: "18px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "28px",
  },
  subscriptionCard: {
    borderRadius: "12px",
    border: "1px solid #E9EAEB",
    background: "#FFFFFF",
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
    color: "#181D27",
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
    borderBottom: "1px solid #F9FAFB",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  detailLabel: {
    color: "#535862",
    fontFamily: "Inter",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "20px",
  },
  detailValue: {
    color: "#181D27",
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
    color: "#181D27",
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
    color: "#717680",
  },
  emptyTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#414651",
    marginBottom: "8px",
  },
  emptyDescription: {
    fontSize: "14px",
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

export const UserSubscriptionInfo = () => {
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
  const hasPaidPlan =
    paymentInfo && paymentInfo.current_plan.price > 0 && paymentInfo.auto_renew;

  const handleCancelSubscription = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (!user?.id && !user?.user?.id) {
      message.error("User ID not found");
      return;
    }

    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelPlanMutation.mutateAsync({
        user_id: user?.id || user?.user?.id || "",
      });
      message.success("Subscription cancelled successfully");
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
      title: "Plan",
      dataIndex: "pricing_plan_name",
      key: "pricing_plan_name",
      render: (name: string, record: PricingPlanHistoryItem) => (
        <div>
          <div
            style={{
              fontWeight: 600,
              color: "#181D27",
              fontSize: "14px",
              lineHeight: "20px",
            }}
          >
            {name}
          </div>
          {record.previous_pricing_plan_name && (
            <div
              style={{ fontSize: "12px", color: "#717680", marginTop: "4px" }}
            >
              From: {record.previous_pricing_plan_name}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Action",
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
                  : "#F9FAFB",
            color:
              action === "activated" || action === "renewed"
                ? "#027A48"
                : action === "cancelled"
                  ? "#B42318"
                  : "#414651",
          }}
        >
          {action}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive: boolean) => (
        <Tag className={isActive ? classes.activeTag : classes.inactiveTag}>
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Date",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => (
        <span style={{ color: "#535862", fontSize: "14px" }}>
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
          hasPaidPlan={!!hasPaidPlan}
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
              <div className={classes.historyTitle}>Billing History</div>
            )}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: historyResponse?.data?.total || history.length,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} records`,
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
        title="Cancel Subscription"
        subtitle="Are you sure you want to cancel your subscription? If you cancel, your credit card will not be charged in the future."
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
              Keep Subscription
            </Button>
            <Button
              type="primary"
              danger
              onClick={handleConfirmCancel}
              loading={cancelPlanMutation.isPending}
            >
              Yes, Cancel Subscription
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
            This action cannot be undone. Your subscription will remain active
            until the end of the current billing period.
          </p>
        </div>
      </BaseModal>
    </div>
  );
};
