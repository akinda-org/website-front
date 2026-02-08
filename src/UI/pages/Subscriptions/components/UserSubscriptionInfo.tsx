import { App, Card, Spin, Tag } from "antd";
import { createUseStyles } from "react-jss";
import { useAuth } from "../../../../api/auth/AuthProvider";
import {
  usePricingPlanHistory,
  useCancelPricingPlan,
} from "../../../../api/services/pricing-plan.hooks";
import type { PricingPlanHistoryItem } from "../../../../api/services/pricing-plan.type";
import dayjs from "dayjs";
import { CancelSubscriptionCard } from "./CancelSubscriptionCard";
import Table from "../../../components/CustomAntdComponents/Table";
import type { ColumnsType } from "antd/es/table";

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
    fontSize: "16px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "24px",
    marginBottom: "16px",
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

  // Get user subscription history
  const {
    data: historyResponse,
    isLoading: isLoadingHistory,
  } = usePricingPlanHistory({
    user_id: user?.id || user?.user?.id,
    page: 1,
    limit: 10,
  });

  const cancelPlanMutation = useCancelPricingPlan();

  const history = historyResponse?.data?.history || [];
  const activeSubscription = history.find((item) => item.is_active);

  const handleCancelSubscription = async () => {
    if (!user?.id && !user?.user?.id) {
      message.error("User ID not found");
      return;
    }

    try {
      await cancelPlanMutation.mutateAsync({
        user_id: user?.id || user?.user?.id || "",
      });
      message.success("Subscription cancelled successfully");
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };

  const columns: ColumnsType<PricingPlanHistoryItem> = [
    {
      title: "Plan",
      dataIndex: "pricing_plan_name",
      key: "pricing_plan_name",
      render: (name: string, record: PricingPlanHistoryItem) => (
        <div>
          <div style={{ fontWeight: 600, color: "#181D27", fontSize: "14px", lineHeight: "20px" }}>
            {name}
          </div>
          {record.previous_pricing_plan_name && (
            <div style={{ fontSize: "12px", color: "#717680", marginTop: "4px" }}>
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

  if (isLoadingHistory) {
    return (
      <div className={classes.container}>
        <Card className={classes.card}>
          <div style={{ display: "flex", justifyContent: "center", padding: "32px" }}>
            <Spin size="large" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      {activeSubscription ? (
        <>
          <Card className={classes.card}>
            <div className={classes.header}>
              <div className={classes.title}>My Subscription</div>
            </div>
            <div className={classes.subscriptionCard}>
              <div className={classes.subscriptionHeader}>
                <div className={classes.planInfo}>
                  <div className={classes.planName}>
                    {activeSubscription.pricing_plan_name}
                  </div>
                  <Tag className={classes.activeTag}>Active</Tag>
                </div>
              </div>
              <div className={classes.planDetails}>
                <div className={classes.detailRow}>
                  <span className={classes.detailLabel}>Activated</span>
                  <span className={classes.detailValue}>
                    {dayjs(activeSubscription.created_at).format("MMM DD, YYYY")}
                  </span>
                </div>
                <div className={classes.detailRow}>
                  <span className={classes.detailLabel}>Status</span>
                  <Tag className={classes.activeTag}>Active</Tag>
                </div>
              </div>
            </div>
          </Card>

          <CancelSubscriptionCard
            onCancel={handleCancelSubscription}
            isLoading={cancelPlanMutation.isPending}
          />
        </>
      ) : (
        <Card className={classes.card}>
          <div className={classes.emptyState}>
            <div className={classes.emptyTitle}>No Active Subscription</div>
            <div className={classes.emptyDescription}>
              You don't have an active subscription plan.
            </div>
          </div>
        </Card>
      )}

      {history.length > 0 && (
        <Card className={classes.card}>
          <div className={classes.historySection}>
            <div className={classes.historyTitle}>Billing History</div>
            <Table
              columns={columns}
              dataSource={history}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `Total ${total} records`,
              }}
            />
          </div>
        </Card>
      )}
    </div>
  );
};

