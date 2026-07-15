import React from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import dayjs from "dayjs";
import type { PaymentInfo } from "../../../../api/services/pricing-plan.type";
import { isAnnualPricingPlanDuration } from "../../../../api/services/pricing-plan.billing";
import { PaymentDetailsCard } from "./PaymentDetailsCard";

const useStyles = createUseStyles({
  container: {
    marginTop: "24px",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: "16px",
  },
  card: {
    boxSizing: "border-box",
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    padding: "24px",
  },
  planCard: {
    flex: "1 1 460px",
    maxWidth: "720px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  textGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  planName: {
    margin: 0,
    fontFamily: "Inter",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "2px 6px",
    borderRadius: "8px",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
  },
  badgeActive: {
    background: "#ecfdf3",
    border: "1px solid #abefc6",
    color: "#067647",
  },
  badgeInactive: {
    background: "#fef3f2",
    border: "1px solid #fecdca",
    color: "#b42318",
  },
  price: {
    margin: 0,
    fontFamily: "Inter",
    fontSize: "24px",
    fontWeight: 500,
    lineHeight: "32px",
    color: "#181d27",
  },
  pricePeriod: {
    fontSize: "16px",
    fontWeight: 400,
    color: "#535862",
  },
  subText: {
    margin: 0,
    fontFamily: "Inter",
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: "#535862",
  },
  subTextMuted: {
    color: "#717680",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
    border: "2px solid transparent",
    borderRadius: "8px",
    padding: "8px 14px",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    cursor: "pointer",
    transition: "background 0.15s ease, color 0.15s ease",
  },
  btnPrimary: {
    background: "#7f56d9",
    color: "#ffffff",
    boxShadow:
      "inset 0 -2px 0 0 rgba(10,13,18,0.08), 0 1px 2px 0 rgba(10,13,18,0.05)",
    "&:hover": { background: "#6941c6" },
  },
  btnGhost: {
    background: "transparent",
    color: "#535862",
    "&:hover": { color: "#181d27" },
  },
  linkBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    alignSelf: "flex-start",
    padding: 0,
    border: "none",
    background: "transparent",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#6941c6",
    cursor: "pointer",
    "&:hover": { color: "#53389e" },
  },
});

const formatAmount = (amount: number, currency: string) => {
  const symbol = currency === "USD" ? "$" : `${currency} `;
  return `${symbol}${amount}`;
};

interface PaymentInfoCardsProps {
  paymentInfo: PaymentInfo;
  onCancelSubscription: (e?: React.MouseEvent) => void;
  onResumeAutoRenewal: (e?: React.MouseEvent) => void;
  isResumingAutoRenewal?: boolean;
  onScrollToPlans?: () => void;
}

const scrollToPlansSection = (onBeforeScroll?: () => void) => {
  onBeforeScroll?.();
  document
    .querySelector(".sp-root")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export const PaymentInfoCards: React.FC<PaymentInfoCardsProps> = ({
  paymentInfo,
  onCancelSubscription,
  onResumeAutoRenewal,
  isResumingAutoRenewal = false,
  onScrollToPlans,
}) => {
  const { t } = useTranslation();
  const classes = useStyles();

  const handleScrollToPlans = () => scrollToPlansSection(onScrollToPlans);

  const { current_plan, next_payment, payment_details, auto_renew } =
    paymentInfo;

  const currency =
    next_payment?.currency || payment_details?.currency || "USD";

  if (!current_plan) {
    return (
      <div className={classes.container}>
        <div className={`${classes.card} ${classes.planCard}`}>
          <div className={classes.textGroup}>
            <p className={classes.subText}>
              {t("pages.subscriptions.payment.noActivePlan")}
            </p>
          </div>
          <div className={classes.actions}>
            <button
              type="button"
              className={`${classes.btn} ${classes.btnPrimary}`}
              onClick={handleScrollToPlans}
            >
              {t("pages.subscriptions.payment.changePlan")}
            </button>
          </div>
        </div>
        {payment_details && (
          <PaymentDetailsCard
            paymentMethod={payment_details.payment_method}
            currentCardId={payment_details.card_id}
          />
        )}
      </div>
    );
  }

  const isPaidPlan = current_plan.price > 0;
  const isAutoRenewOff = isPaidPlan && !auto_renew;
  const isAnnual = isAnnualPricingPlanDuration(current_plan.duration);
  const periodLabel = isAnnual
    ? t("pages.subscriptions.payment.perYear")
    : t("pages.subscriptions.payment.perMonth");
  const planEndDate = dayjs(paymentInfo.plan_expires_at).format("MMMM D, YYYY");

  return (
    <div className={classes.container}>
      <div className={`${classes.card} ${classes.planCard}`}>
        <div className={classes.textGroup}>
          <div className={classes.nameRow}>
            <h3 className={classes.planName}>{current_plan.name}</h3>
            <span className={`${classes.badge} ${classes.badgeActive}`}>
              {t("pages.subscriptions.payment.activeBadge")}
            </span>
          </div>

          <p className={classes.price}>
            {formatAmount(current_plan.price, currency)}
            {isPaidPlan && (
              <span
                className={
                  isAutoRenewOff ? undefined : classes.pricePeriod
                }
              >
                /{periodLabel}
              </span>
            )}
          </p>

          <p
            className={`${classes.subText} ${
              isAutoRenewOff ? classes.subTextMuted : ""
            }`}
          >
            {isAutoRenewOff
              ? t("pages.subscriptions.payment.planEndDate", {
                  date: planEndDate,
                })
              : isPaidPlan
                ? `${t("pages.subscriptions.payment.nextBillingDate", {
                    date: dayjs(paymentInfo.plan_expires_at).format(
                      "MMM D, YYYY",
                    ),
                  })} ${
                    auto_renew
                      ? t("pages.subscriptions.payment.autoRenewOn")
                      : t("pages.subscriptions.payment.autoRenewOff")
                  }`
                : t("pages.subscriptions.payment.freePlanNote")}
          </p>
        </div>

        <div className={classes.actions}>
          {isAutoRenewOff ? (
            <button
              type="button"
              className={`${classes.btn} ${classes.btnPrimary}`}
              onClick={onResumeAutoRenewal}
              disabled={isResumingAutoRenewal}
            >
              {t("pages.subscriptions.payment.resumeAutoRenewal")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`${classes.btn} ${classes.btnPrimary}`}
                onClick={handleScrollToPlans}
              >
                {t("pages.subscriptions.payment.changePlan")}
              </button>
              {isPaidPlan && (
                <button
                  type="button"
                  className={`${classes.btn} ${classes.btnGhost}`}
                  onClick={onCancelSubscription}
                >
                  {t("pages.subscriptions.payment.cancelCardCta")}
                </button>
              )}
            </>
          )}
        </div>

        <button type="button" className={classes.linkBtn} onClick={handleScrollToPlans}>
          {t("pages.subscriptions.payment.viewFullPlanDetails")}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </button>
      </div>

      {payment_details && (
        <PaymentDetailsCard
          paymentMethod={payment_details.payment_method}
          currentCardId={payment_details.card_id}
        />
      )}
    </div>
  );
};
