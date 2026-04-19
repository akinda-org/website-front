import { useState } from "react";
import { Spin } from "antd";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type { StripePaymentElementOptions } from "@stripe/stripe-js";
import { createUseStyles } from "react-jss";
import { useConfirmSetupIntent } from "../../../../api/services/stripe.hooks";
import { Button } from "../../../components/CustomAntdComponents/Button";

/**
 * Regional / wallet rails we hide so the Payment Element stays card-focused.
 * (Stripe type definitions may lag; `excludedPaymentMethodTypes` is supported at runtime.)
 */
const STRIPE_EXCLUDED_PAYMENT_METHOD_TYPES: string[] = [
  "naver_pay",
  "kakao_pay",
  "cashapp",
  "kr_card",
  "samsung_pay",
];

const stripePaymentElementOptions = {
  layout: {
    type: "accordion" as const,
    defaultCollapsed: false,
  },
  wallets: {
    applePay: "never" as const,
    googlePay: "never" as const,
    link: "never" as const,
  },
  paymentMethodOrder: ["card"],
  excludedPaymentMethodTypes: STRIPE_EXCLUDED_PAYMENT_METHOD_TYPES,
} as StripePaymentElementOptions;

const useStyles = createUseStyles({
  stripeFormWrapper: {
    position: "relative",
    padding: "0 24px",
    zIndex: 1,
    width: "100%",
  },
  stripeErrorText: {
    fontSize: 14,
    fontWeight: 500,
    color: "#d92d20",
    textAlign: "center",
    padding: "0 24px",
    margin: 0,
    marginTop: 8,
  },
  loadingContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px 24px",
  },
  formActions: {
    display: "flex",
    gap: 12,
    padding: "32px 24px 24px",
    width: "100%",
    position: "relative",
    zIndex: 1,
  },
  formActionBtn: {
    flex: 1,
  },
});

interface StripeCardFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function StripeCardForm({ onSuccess, onCancel }: StripeCardFormProps) {
  const classes = useStyles();
  const stripe = useStripe();
  const elements = useElements();
  const confirmMutation = useConfirmSetupIntent();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const isLoading = !stripe || !elements;

  const handleSubmit = async () => {
    if (!stripe || !elements) return;

    setErrorMessage(null);
    setIsConfirming(true);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setErrorMessage(
          submitError.message ||
            "Please check your card details and try again.",
        );
        return;
      }

      const { error, setupIntent } = await stripe.confirmSetup({
        elements,
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(
          error.message || "An error occurred. Please try again.",
        );
        return;
      }

      if (setupIntent) {
        await confirmMutation.mutateAsync({
          setup_intent_id: setupIntent.id,
          is_default: true,
        });
        onSuccess();
      }
    } catch {
      // Mutations already surface errors via onError where applicable
    } finally {
      setIsConfirming(false);
    }
  };

  const busy = isConfirming || confirmMutation.isPending;

  return (
    <>
      <div className={classes.stripeFormWrapper}>
        {isLoading ? (
          <div className={classes.loadingContainer}>
            <Spin size="large" />
          </div>
        ) : (
          <PaymentElement options={stripePaymentElementOptions} />
        )}
      </div>

      {errorMessage && (
        <p className={classes.stripeErrorText}>{errorMessage}</p>
      )}

      <div className={classes.formActions}>
        <Button
          type="default"
          size="large"
          block
          onClick={onCancel}
          disabled={busy}
          className={classes.formActionBtn}
        >
          Cancel
        </Button>
        <Button
          type="primary"
          size="large"
          block
          onClick={handleSubmit}
          loading={busy}
          disabled={isLoading || busy}
          className={classes.formActionBtn}
        >
          Add Card
        </Button>
      </div>
    </>
  );
}
