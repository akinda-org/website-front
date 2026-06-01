import React, { useState } from "react";
import { App, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { useAuth } from "../../../../api/auth/AuthProvider";
import {
  usePricingPlanHistory,
  useCancelPricingPlan,
  useResumePricingPlan,
  usePaymentInfo,
} from "../../../../api/services/pricing-plan.hooks";
import { PaymentInfoCards } from "./PaymentInfoCards";
import { BillingHistoryTable } from "./BillingHistoryTable";
import { CancelSubscriptionModal } from "./CancelSubscriptionModal";

const useStyles = createUseStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    marginBottom: "24px",
  },
  loading: {
    display: "flex",
    justifyContent: "center",
    padding: "32px",
  },
});

interface UserSubscriptionInfoProps {
  /** Called before scrolling to the plans table (resets billing tab). */
  onScrollToPlans?: () => void;
}

export const UserSubscriptionInfo: React.FC<UserSubscriptionInfoProps> = ({
  onScrollToPlans,
}) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const { message } = App.useApp();
  const { user } = useAuth();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: historyResponse, isLoading: isLoadingHistory } =
    usePricingPlanHistory({
      user_id: user?.id || user?.user?.id,
      page: currentPage,
      limit: pageSize,
    });

  const { data: paymentInfo, isLoading: isLoadingPaymentInfo } =
    usePaymentInfo();

  const cancelPlanMutation = useCancelPricingPlan();
  const resumePlanMutation = useResumePricingPlan();

  const history = historyResponse?.data?.history ?? [];
  const total = historyResponse?.data?.total ?? history.length;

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

  const handleResumeAutoRenewal = async (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (!user?.id && !user?.user?.id) {
      message.error(t("pages.subscriptions.messages.userIdMissing"));
      return;
    }

    try {
      await resumePlanMutation.mutateAsync({
        user_id: user?.id || user?.user?.id || "",
      });
      message.success(t("pages.subscriptions.messages.resumedSuccess"));
    } catch {
      // Error is handled by the mutation hook
    }
  };

  if (isLoadingHistory || isLoadingPaymentInfo) {
    return (
      <div className={classes.container}>
        <div className={classes.loading}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      {paymentInfo && (
        <PaymentInfoCards
          paymentInfo={paymentInfo}
          onCancelSubscription={handleCancelSubscription}
          onResumeAutoRenewal={handleResumeAutoRenewal}
          isResumingAutoRenewal={resumePlanMutation.isPending}
          onScrollToPlans={onScrollToPlans}
        />
      )}

      {history.length > 0 && (
        <BillingHistoryTable
          history={history}
          total={total}
          page={currentPage}
          pageSize={pageSize}
          loading={isLoadingHistory}
          currentPlanName={paymentInfo?.current_plan.name}
          currentPlanPrice={paymentInfo?.current_plan.price}
          currency={
            paymentInfo?.next_payment.currency ||
            paymentInfo?.payment_details.currency ||
            "USD"
          }
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}

      <CancelSubscriptionModal
        open={isCancelModalOpen}
        onCancel={() => setIsCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        loading={cancelPlanMutation.isPending}
      />
    </div>
  );
};
