import React, { useEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { App, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { useValidatePromocode } from "../../../../api/services/promocode.hooks";
import { useBuyPricingPlan } from "../../../../api/services/pricing-plan.hooks";
import { isAnnualPricingPlanDuration } from "../../../../api/services/pricing-plan.billing";
import type { PricingPlanWithFeatures } from "../../../../api/services/pricing-plan.type";
import { Paths } from "../../../../router/paths";
import { translateSubscriptionPlanDisplayName } from "../subscriptionPlanDisplayName";
import { AlertCircleIcon, XIcon } from "../../../../assets/icons";
import {
  trackSubscriptionCheckoutStarted,
  trackSubscriptionCompleted,
  trackSubscriptionFailed,
  trackSubscriptionPaymentSubmitted,
} from "../../../../analytics/amplitude";
import styles from "./CheckoutOrderSummary.module.css";

/** Matches Figma mock ($2.90 tax on $70 plan). */
const ESTIMATED_TAX_RATE = 2.9 / 70;

type PromoStatus = "idle" | "validating" | "success" | "error";

interface Props {
  plan: PricingPlanWithFeatures;
  selectedCardId: string | null;
  newCardToken: string | null;
  phoneNumber: string;
}

export const CheckoutOrderSummary: React.FC<Props> = ({
  plan,
  selectedCardId,
  newCardToken,
  phoneNumber,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();

  const [promoCode, setPromoCode] = useState("");
  const [promoStatus, setPromoStatus] = useState<PromoStatus>("idle");
  const [promoError, setPromoError] = useState("");
  const [promoFinalPrice, setPromoFinalPrice] = useState<number | null>(null);
  const [promoSavings, setPromoSavings] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validatePromoMutation = useValidatePromocode();
  const buyPlanMutation = useBuyPricingPlan();

  const planPrice = plan.plan.price;
  const isAnnual = isAnnualPricingPlanDuration(plan.plan.duration);
  const periodLabel = isAnnual
    ? t("pages.subscriptions.orderSummary.annualSubscription")
    : t("pages.subscriptions.orderSummary.monthlySubscription");
  const periodCycle = isAnnual
    ? t("pages.subscriptions.orderSummary.periodYear")
    : t("pages.subscriptions.orderSummary.periodMonth");

  const subtotal =
    promoStatus === "success" && promoFinalPrice != null
      ? promoFinalPrice
      : planPrice;

  const estimatedTax =
    Math.round(subtotal * ESTIMATED_TAX_RATE * 100) / 100;
  const totalPrice = Math.round((subtotal + estimatedTax) * 100) / 100;

  const planTrackingProps = {
    plan_id: plan.plan.id,
    plan_name: plan.plan.name,
    price: totalPrice,
  };

  useEffect(() => {
    trackSubscriptionCheckoutStarted(planTrackingProps);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- track once per plan
  }, [plan.plan.id]);

  const handlePromoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setPromoCode(val);
    if (promoStatus !== "idle") {
      setPromoStatus("idle");
      setPromoError("");
      setPromoFinalPrice(null);
      setPromoSavings(null);
    }
  };

  const handleValidate = async () => {
    if (!promoCode.trim() || promoStatus === "validating") return;
    setPromoStatus("validating");
    try {
      const res = await validatePromoMutation.mutateAsync({
        code: promoCode.trim(),
        pricing_plan_id: plan.plan.id,
      });
      const data = res.data;
      const accepted = res.success || data?.valid || data?.is_valid;
      if (accepted && data?.discounted_price != null) {
        setPromoStatus("success");
        const basis = data.original_price ?? planPrice;
        setPromoFinalPrice(data.discounted_price);
        setPromoSavings(Math.max(0, basis - data.discounted_price));
      } else if (accepted) {
        setPromoStatus("success");
        setPromoFinalPrice(planPrice);
        setPromoSavings(0);
      } else {
        setPromoStatus("error");
        setPromoError(
          res.data?.message ??
            t("pages.subscriptions.orderSummary.promocodeInvalid"),
        );
      }
    } catch {
      setPromoStatus("error");
      setPromoError(t("pages.subscriptions.orderSummary.promocodeInvalid"));
    }
  };

  const handleClearPromo = () => {
    setPromoCode("");
    setPromoStatus("idle");
    setPromoError("");
    setPromoFinalPrice(null);
    setPromoSavings(null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleValidate();
  };

  const handlePay = async () => {
    if (!plan.plan.id) {
      message.error(t("pages.subscriptions.orderSummary.missingInfo"));
      return;
    }
    setIsSubmitting(true);
    trackSubscriptionPaymentSubmitted({
      ...planTrackingProps,
      has_promocode: promoStatus === "success" && Boolean(promoCode),
    });
    try {
      const buyData: {
        pricing_plan_id: number;
        card_id?: string;
        card_token?: string;
        phone_number?: string;
        promocode?: string;
      } = { pricing_plan_id: plan.plan.id };

      if (selectedCardId) buyData.card_id = selectedCardId;
      else if (newCardToken) buyData.card_token = newCardToken;
      if (phoneNumber) buyData.phone_number = phoneNumber;
      if (promoStatus === "success" && promoCode)
        buyData.promocode = promoCode.trim();

      await buyPlanMutation.mutateAsync(buyData);

      trackSubscriptionCompleted(planTrackingProps);
      navigate(Paths.SUBSCRIPTION_RESULT, {
        state: { success: true, planName: plan.plan.name },
      });
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        t("pages.subscriptions.orderSummary.activateFailed");
      trackSubscriptionFailed({
        ...planTrackingProps,
        error_message: errorMessage,
      });
      message.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputHasError = promoStatus === "error";
  const showFocusBorder =
    isFocused && promoStatus !== "error" && promoStatus !== "success";
  const inputClass = [
    styles.inputWrapper,
    showFocusBorder ? styles.inputWrapperFocused : "",
    inputHasError ? styles.inputWrapperError : "",
  ]
    .filter(Boolean)
    .join(" ");

  const displayPlanName = translateSubscriptionPlanDisplayName(plan.plan.name, t);

  return (
    <aside className={styles.panel}>
      <div className={styles.content}>
        <h2 className={styles.title}>
          {t("pages.subscriptions.orderSummary.title")}
        </h2>

        <div className={styles.inputSection}>
          <label className={styles.inputLabel} htmlFor="checkout-promo">
            {t("pages.subscriptions.orderSummary.promocodeLabel")}
          </label>
          <div className={inputClass}>
            <input
              id="checkout-promo"
              ref={inputRef}
              className={styles.promoInput}
              value={promoCode}
              onChange={handlePromoChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={t(
                "pages.subscriptions.orderSummary.promocodePlaceholder",
              )}
              disabled={
                promoStatus === "validating" || promoStatus === "success"
              }
            />
            {promoStatus === "validating" && <Spin size="small" />}
            {promoStatus === "idle" && promoCode && (
              <button
                className={styles.inputIconBtn}
                onClick={handleValidate}
                type="button"
                aria-label={t(
                  "pages.subscriptions.orderSummary.applyPromoAria",
                )}
              >
                {t("pages.subscriptions.orderSummary.apply")}
              </button>
            )}
            {promoStatus === "success" && (
              <button
                className={`${styles.inputIconBtn} ${styles.inputIconBtnClear}`}
                onClick={handleClearPromo}
                type="button"
                aria-label={t(
                  "pages.subscriptions.orderSummary.clearPromoAria",
                )}
              >
                <XIcon />
              </button>
            )}
            {promoStatus === "error" && <AlertCircleIcon />}
          </div>
          {promoStatus === "success" && (
            <p className={styles.successText}>
              {t("pages.subscriptions.orderSummary.promocodeSuccess")}
            </p>
          )}
          {promoStatus === "error" && (
            <p className={styles.errorText}>
              {promoError ||
                t("pages.subscriptions.orderSummary.promocodeInvalid")}
            </p>
          )}
        </div>

        <div className={styles.row}>
          <div className={styles.rowLeft}>
            <span className={styles.planName}>{displayPlanName}</span>
            <span className={styles.planPeriod}>{periodLabel}</span>
          </div>
          <span className={styles.rowValue}>${planPrice.toFixed(2)}</span>
        </div>

        {promoStatus === "success" &&
          promoSavings != null &&
          promoSavings > 0 && (
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                {t("pages.subscriptions.orderSummary.discount")}
              </span>
              <span className={styles.rowValue}>
                -${promoSavings.toFixed(2)}
              </span>
            </div>
          )}

        <div className={styles.row}>
          <span className={styles.rowLabel}>
            {t("pages.subscriptions.checkout.taxEstimated")}
          </span>
          <span className={styles.rowValue}>${estimatedTax.toFixed(2)}</span>
        </div>

        <div className={styles.divider} />

        <div className={styles.row}>
          <span className={styles.rowLabel}>
            {t("pages.subscriptions.orderSummary.total")}
          </span>
          <span className={styles.rowValue}>${totalPrice.toFixed(2)}</span>
        </div>

        <div className={styles.billingNote}>
          <strong>{t("pages.subscriptions.orderSummary.recurringBilling")}</strong>{" "}
          <Trans
            i18nKey="pages.subscriptions.checkout.recurringCharge"
            values={{
              amount: totalPrice.toFixed(2),
              period: periodCycle,
            }}
            components={{ strong: <strong /> }}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <Button
          type="primary"
          className={styles.payBtn}
          onClick={handlePay}
          loading={isSubmitting}
          disabled={!selectedCardId && !newCardToken}
          block
          size="large"
        >
          {t("pages.subscriptions.checkout.paySubscribe")}
        </Button>
      </div>
    </aside>
  );
};
