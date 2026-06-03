import { useState, useRef, useEffect } from "react";
import { Trans, useTranslation } from "react-i18next";
import { App, Modal, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { useValidatePromocode } from "../../../../api/services/promocode.hooks";
import { useBuyPricingPlan } from "../../../../api/services/pricing-plan.hooks";
import { isAnnualPricingPlanDuration } from "../../../../api/services/pricing-plan.billing";
import type { PricingPlanWithFeatures } from "../../../../api/services/pricing-plan.type";
import { Paths } from "../../../../router/paths";
import styles from "./OrderSummaryModal.module.css";
import { AlertCircleIcon, XIcon } from "../../../../assets/icons";
import {
  trackSubscriptionCheckoutStarted,
  trackSubscriptionCompleted,
  trackSubscriptionFailed,
  trackSubscriptionPaymentSubmitted,
} from "../../../../analytics/amplitude";

type PromoStatus = "idle" | "validating" | "success" | "error";

interface Props {
  open: boolean;
  onClose: () => void;
  plan: PricingPlanWithFeatures;
  selectedCardId: string | null;
  newCardToken: string | null;
  phoneNumber: string;
}

export default function OrderSummaryModal({
  open,
  onClose,
  plan,
  selectedCardId,
  newCardToken,
  phoneNumber,
}: Props) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();

  const [promoCode, setPromoCode] = useState("");
  const [promoStatus, setPromoStatus] = useState<PromoStatus>("idle");
  const [promoError, setPromoError] = useState("");
  /** Final subscription price after promo (`discounted_price` from validate API). */
  const [promoFinalPrice, setPromoFinalPrice] = useState<number | null>(null);
  /** Dollar amount off, from validate (`original_price` − `discounted_price` when API sends both). */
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

  const totalPrice =
    promoStatus === "success" && promoFinalPrice != null
      ? promoFinalPrice
      : planPrice;

  const planTrackingProps = {
    plan_id: plan.plan.id,
    plan_name: plan.plan.name,
    price: totalPrice,
  };

  useEffect(() => {
    if (open) {
      trackSubscriptionCheckoutStarted(planTrackingProps);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- track when modal opens for this plan
  }, [open, plan.plan.id]);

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
      const accepted =
        res.success || data?.valid || data?.is_valid;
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
          res.data?.message ?? t("pages.subscriptions.orderSummary.promocodeInvalid"),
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
    if (e.key === "Enter") {
      handleValidate();
    }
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

  const handleClose = () => {
    setPromoCode("");
    setPromoStatus("idle");
    setPromoError("");
    setPromoFinalPrice(null);
    setPromoSavings(null);
    onClose();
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

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={480}
      centered
      styles={{ body: { padding: 0 } }}
      closable={false}
    >
      <div className={styles.content}>
        <p className={styles.title}>
          {t("pages.subscriptions.orderSummary.title")}
        </p>

        {/* Promo code input */}
        <div className={styles.inputSection}>
          <label className={styles.inputLabel}>
            {t("pages.subscriptions.orderSummary.promocodeLabel")}
          </label>
          <div className={inputClass}>
            <input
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
              {promoError || t("pages.subscriptions.orderSummary.promocodeInvalid")}
            </p>
          )}
        </div>

        {/* Plan row */}
        <div className={styles.row}>
          <div className={styles.rowLeft}>
            <span className={styles.planName}>{plan.plan.name}</span>
            <span className={styles.planPeriod}>{periodLabel}</span>
          </div>
          <span className={styles.rowValue}>${planPrice}</span>
        </div>

        {/* Discount row */}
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

        <div className={styles.divider} />

        {/* Total row */}
        <div className={styles.row}>
          <span className={styles.rowLabel}>
            {t("pages.subscriptions.orderSummary.total")}
          </span>
          <span className={styles.rowValue}>${totalPrice.toFixed(2)}</span>
        </div>

        {/* Recurring billing note */}
        <div className={styles.billingNote}>
          <strong>{t("pages.subscriptions.orderSummary.recurringBilling")}</strong>{" "}
          <Trans
            i18nKey="pages.subscriptions.orderSummary.recurringCharge"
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
          {t("pages.subscriptions.orderSummary.paySubscribe")}
        </Button>
        <Button
          className={styles.backBtn}
          onClick={() => navigate(Paths.SUBSCRIPTIONS)}
          block
          size="large"
        >
          {t("pages.subscriptions.orderSummary.backToPlans")}
        </Button>
      </div>
    </Modal>
  );
}
