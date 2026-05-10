import { useState, useRef } from "react";
import { App, Modal, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { useValidatePromocode } from "../../../../api/services/promocode.hooks";
import { useBuyPricingPlan } from "../../../../api/services/pricing-plan.hooks";
import type { PricingPlanWithFeatures } from "../../../../api/services/pricing-plan.type";
import { Paths } from "../../../../router/paths";
import styles from "./OrderSummaryModal.module.css";
import { AlertCircleIcon, XIcon } from "../../../../assets/icons";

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
  const periodLabel =
    plan.plan.duration === 365 ? "Annual subscription" : "Monthly subscription";
  const periodCycle = plan.plan.duration === 365 ? "year" : "month";

  const totalPrice =
    promoStatus === "success" && promoFinalPrice != null
      ? promoFinalPrice
      : planPrice;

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
        setPromoError(res.data?.message ?? "Does not exist");
      }
    } catch {
      setPromoStatus("error");
      setPromoError("Does not exist");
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
      message.error("Missing required information");
      return;
    }
    setIsSubmitting(true);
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

      navigate(Paths.SUBSCRIPTION_RESULT, {
        state: { success: true, planName: plan.plan.name },
      });
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      message.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to activate subscription",
      );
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
        <p className={styles.title}>Order summary</p>

        {/* Promo code input */}
        <div className={styles.inputSection}>
          <label className={styles.inputLabel}>Promocode</label>
          <div className={inputClass}>
            <input
              ref={inputRef}
              className={styles.promoInput}
              value={promoCode}
              onChange={handlePromoChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Enter code"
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
                aria-label="Apply promo code"
              >
                Apply
              </button>
            )}
            {promoStatus === "success" && (
              <button
                className={`${styles.inputIconBtn} ${styles.inputIconBtnClear}`}
                onClick={handleClearPromo}
                type="button"
                aria-label="Clear promo code"
              >
                <XIcon />
              </button>
            )}
            {promoStatus === "error" && <AlertCircleIcon />}
          </div>
          {promoStatus === "success" && (
            <p className={styles.successText}>
              Promocode was applied successfully
            </p>
          )}
          {promoStatus === "error" && (
            <p className={styles.errorText}>{promoError || "Does not exist"}</p>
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
            <span className={styles.rowLabel}>Discount</span>
            <span className={styles.rowValue}>
              -${promoSavings.toFixed(2)}
            </span>
          </div>
        )}

        <div className={styles.divider} />

        {/* Total row */}
        <div className={styles.row}>
          <span className={styles.rowLabel}>Total</span>
          <span className={styles.rowValue}>${totalPrice.toFixed(2)}</span>
        </div>

        {/* Recurring billing note */}
        <div className={styles.billingNote}>
          <strong>Recurring billing:</strong> You will be charged{" "}
          <strong>${totalPrice.toFixed(2)}</strong> every {periodCycle} starting
          today. You can cancel anytime.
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
          Pay&amp;Subscribe
        </Button>
        <Button
          className={styles.backBtn}
          onClick={() => navigate(Paths.SUBSCRIPTIONS)}
          block
          size="large"
        >
          Back to plans
        </Button>
      </div>
    </Modal>
  );
}
