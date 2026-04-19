import { Spin } from "antd";
import { Elements } from "@stripe/react-stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import { useAddPaymentMethodModalStyles } from "./addPaymentMethodModal.styles";
import { StripeCardForm } from "./StripeCardForm";

interface StripeElementsOptions {
  clientSecret: string;
  appearance: {
    theme: "stripe";
    variables: {
      colorPrimary: string;
      borderRadius: string;
      fontFamily: string;
    };
  };
}

interface InternationalCardStripeStepProps {
  stripeJs: Stripe | null;
  stripeJsLoading: boolean;
  stripeElementsOptions: StripeElementsOptions | null;
  stripeClientSecret: string | null;
  isSetupIntentPending: boolean;
  onBack: () => void;
  onClose: () => void;
  onSuccess: () => void;
}

export function InternationalCardStripeStep({
  stripeJs,
  stripeJsLoading,
  stripeElementsOptions,
  stripeClientSecret,
  isSetupIntentPending,
  onBack,
  onClose,
  onSuccess,
}: InternationalCardStripeStepProps) {
  const classes = useAddPaymentMethodModalStyles();

  return (
    <div className={classes.modalInner}>
      <div className={classes.bgPattern}>
        <img
          src="/Background_pattern_decorative.png"
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <div className={classes.selectHeader}>
        <div
          className={`${classes.featuredIcon} ${classes.featuredIconClickable}`}
          onClick={onBack}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onBack()}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 12H5M5 12L12 19M5 12L12 5"
              stroke="#414651"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <p className={classes.modalTitle}>Add international card</p>
          <p className={classes.stripeSubtitle}>
            Visa, Mastercard, American Express
          </p>
        </div>
      </div>

      <div className={classes.spacer} />

      {stripeJsLoading ? (
        <div className={classes.loadingContainer}>
          <Spin size="large" />
        </div>
      ) : !stripeJs ? (
        <p className={classes.stripeErrorText}>
          Stripe could not load. Set{" "}
          <code style={{ fontSize: 12 }}>VITE_STRIPE_PUBLISHABLE_KEY</code> in
          your environment and restart the dev server.
        </p>
      ) : !stripeElementsOptions || isSetupIntentPending ? (
        <div className={classes.loadingContainer}>
          <Spin size="large" />
        </div>
      ) : (
        <Elements
          key={stripeClientSecret ?? undefined}
          stripe={stripeJs}
          options={stripeElementsOptions}
        >
          <StripeCardForm onSuccess={onSuccess} onCancel={onClose} />
        </Elements>
      )}
    </div>
  );
}
