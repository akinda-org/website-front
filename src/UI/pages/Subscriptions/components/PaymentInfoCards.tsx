import React from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import dayjs from "dayjs";
import InfoCard from "./InfoCard";
import type { PaymentInfo } from "../../../../api/services/pricing-plan.type";

const useStyles = createUseStyles({
  container: {
    marginTop: "30px",
    display: "grid",
    gap: "32px",
  },
  valueInfoCard: {
    color: "var(--app-text-heading)",
    fontFamily: "var(--Font-family-font-family-body, Inter)",
    fontSize: "var(--Font-size-text-sm, 14px)",
    fontStyle: "normal",
    fontWeight: 500,
    lineHeight: "var(--Line-height-text-sm, 20px)",
  },
  labelInfoCard: {
    color: "var(--app-text-muted)",
    fontFamily: "var(--Font-family-font-family-body, Inter)",
    fontSize: "var(--Font-size-text-sm, 14px)",
    fontStyle: "normal",
    fontWeight: 500,
    lineHeight: "var(--Line-height-text-sm, 20px)",
    marginBottom: "8px",
  },
});

const formatAmount = (amount: number, currency: string) => {
  const symbol = currency === "USD" ? "$" : currency;
  return `${symbol}${amount}`;
};

interface PaymentInfoCardsProps {
  paymentInfo: PaymentInfo;
  onCancelSubscription: (e?: React.MouseEvent) => void;
}

export const PaymentInfoCards: React.FC<PaymentInfoCardsProps> = ({
  paymentInfo,
  onCancelSubscription,
}) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const isPaidPlan = paymentInfo.current_plan.price > 0;

  return (
    <div className={classes.container}>
      {isPaidPlan && (
        <InfoCard
          title={t("pages.subscriptions.payment.nextPayment")}
          desc={formatAmount(
            paymentInfo.next_payment.amount,
            paymentInfo.next_payment.currency,
          )}
        >
          <div className={classes.valueInfoCard}>
            {t("pages.subscriptions.payment.planExpires", {
              date: dayjs(paymentInfo.plan_expires_at).format("MMM DD, YYYY"),
            })}
          </div>
        </InfoCard>
      )}
      <InfoCard title={t("pages.subscriptions.payment.paymentDetails")}>
        <div>
          <div className={classes.labelInfoCard}>
            {t("pages.subscriptions.payment.paymentMethod")}
          </div>
          <div className={classes.valueInfoCard}>
            {paymentInfo.payment_details.payment_method ??
              t("pages.subscriptions.payment.noPaymentMethod")}
          </div>
        </div>
      </InfoCard>

      {isPaidPlan && (
        <InfoCard
          onClick={onCancelSubscription}
          title={t("pages.subscriptions.payment.cancelCardTitle")}
          desc={t("pages.subscriptions.payment.cancelCardDesc")}
        >
          <div className={classes.valueInfoCard}>
            {t("pages.subscriptions.payment.cancelCardCta")}
          </div>
        </InfoCard>
      )}
    </div>
  );
};
