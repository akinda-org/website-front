import React from "react";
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
    color: "var(--colors-foreground-fg-brand-primary-600, #7F56D9)",
    fontFamily: "var(--Font-family-font-family-body, Inter)",
    fontSize: "var(--Font-size-text-sm, 14px)",
    fontStyle: "normal",
    fontWeight: 500,
    lineHeight: "var(--Line-height-text-sm, 20px)",
  },
  labelInfoCard: {
    color: "var(--colors-text-text-tertiary-600, #535862)",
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
  hasPaidPlan: boolean;
  onCancelSubscription: (e?: React.MouseEvent) => void;
}

export const PaymentInfoCards: React.FC<PaymentInfoCardsProps> = ({
  paymentInfo,
  onCancelSubscription,
}) => {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      <InfoCard title="Subscription">
        <div className={classes.valueInfoCard}>
          Started:{" "}
          {dayjs(paymentInfo.first_plan_started_at).format("MMM DD, YYYY")}
        </div>
      </InfoCard>
      <InfoCard
        title="Next Payment"
        desc={formatAmount(
          paymentInfo.next_payment.amount,
          paymentInfo.next_payment.currency,
        )}
      >
        <div className={classes.valueInfoCard}>
          {paymentInfo.next_payment.amount > 0
            ? dayjs(paymentInfo.next_payment.started_at).format("MMM DD, YYYY")
            : `Plan expires: ${dayjs(paymentInfo.plan_expires_at).format("MMM DD, YYYY")}`}
        </div>
      </InfoCard>
      <InfoCard title="Payment Details">
        <div>
          <div className={classes.labelInfoCard}>Payment Method</div>
          <div className={classes.valueInfoCard}>
            {paymentInfo.payment_details.payment_method ??
              "No payment method on file"}
          </div>
        </div>
      </InfoCard>

      <InfoCard
        onClick={onCancelSubscription}
        title="Cancel Subscription"
        desc="If you cancel, your credit card will not be charged in the future."
      >
        <div className={classes.valueInfoCard}>Cancel Subscription</div>
      </InfoCard>
    </div>
  );
};
