import { useState, useEffect, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { App, Form } from "antd";
import { loadStripe } from "@stripe/stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateCardToken, useConfirmCardToken } from "../../../../api/services/click.hooks";
import { useCreateSetupIntent } from "../../../../api/services/stripe.hooks";
import { cardKeys } from "../../../../api/services/card.hooks";
import { STRIPE_PUBLISHABLE_KEY } from "../../../../api/config";
import { Color } from "../../../../assets/colors";
import OTPForm from "../../PaymentDetails/components/OTPForm";
import { useAddPaymentMethodModalStyles } from "../../PaymentDetails/components/addPaymentMethodModal.styles";
import { PaymentMethodSelectStep } from "../../PaymentDetails/components/PaymentMethodSelectStep";
import { UzbekCardFormStep } from "../../PaymentDetails/components/UzbekCardFormStep";
import { InternationalCardStripeStep } from "../../PaymentDetails/components/InternationalCardStripeStep";

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

const stripeAppearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: Color.brand.solid,
    borderRadius: "8px",
    fontFamily: "'Inter', sans-serif",
  },
};

type AddCardStep = "select" | "uzbek-form" | "otp" | "stripe";

export interface CardsAddCardFlowProps {
  open: boolean;
  onExit: () => void;
}

export function CardsAddCardFlow({ open, onExit }: CardsAddCardFlowProps) {
  const { t } = useTranslation();
  const classes = useAddPaymentMethodModalStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<AddCardStep>("select");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(
    null
  );
  const [stripeJs, setStripeJs] = useState<Stripe | null>(null);
  const [stripeJsLoading, setStripeJsLoading] = useState(false);

  const stripeElementsOptions = useMemo(
    () =>
      stripeClientSecret
        ? {
            clientSecret: stripeClientSecret,
            appearance: stripeAppearance,
          }
        : null,
    [stripeClientSecret]
  );

  useEffect(() => {
    if (step !== "stripe") {
      setStripeJs(null);
      setStripeJsLoading(false);
      return;
    }
    setStripeJsLoading(true);
    let cancelled = false;
    stripePromise
      .then((stripe) => {
        if (!cancelled) {
          setStripeJs(stripe);
          setStripeJsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStripeJs(null);
          setStripeJsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [step]);

  const createCardTokenMutation = useCreateCardToken();
  const confirmCardTokenMutation = useConfirmCardToken();
  const createSetupIntentMutation = useCreateSetupIntent();

  const resetState = useCallback(() => {
    setStep("select");
    setVerificationId(null);
    setPhoneNumber("");
    setOtpError(null);
    setStripeClientSecret(null);
    setStripeJs(null);
    setStripeJsLoading(false);
    form.resetFields();
  }, [form]);

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open, resetState]);

  const handleClose = () => {
    resetState();
    onExit();
  };

  const handleBackToSelect = () => {
    setStep("select");
    setStripeClientSecret(null);
    setStripeJs(null);
    setStripeJsLoading(false);
    form.resetFields();
  };

  const handleUzbekCardSubmit = async () => {
    try {
      const values = await form.validateFields();
      const cardNumberWithoutSpaces = values.card_number.replace(/\s/g, "");
      const expireDateFormatted = values.expire_date.replace("/", "");

      const tokenResponse = await createCardTokenMutation.mutateAsync({
        card_number: cardNumberWithoutSpaces,
        expire_date: expireDateFormatted,
        temporary: 0,
      });

      if (tokenResponse.data.error_code !== 0) {
        message.error(
          tokenResponse.data.error_note || "Failed to create card token"
        );
        return;
      }

      setVerificationId(tokenResponse.data.verification_id);
      setPhoneNumber(tokenResponse.data.phone_number || "");
      setStep("otp");
    } catch (error: unknown) {
      const err = error as { errorFields?: unknown[] };
      if (err?.errorFields) return;
      console.error("Failed to create card token:", error);
    }
  };

  const handleOTPConfirm = async (otp: string) => {
    if (!verificationId) {
      message.error("Verification ID is missing. Please try again.");
      return;
    }

    setOtpError(null);

    try {
      const confirmResponse = await confirmCardTokenMutation.mutateAsync({
        sms_code: otp,
        verification_id: verificationId,
      });

      if (confirmResponse.data.error_code !== 0) {
        setOtpError(
          confirmResponse.data.error_note ||
            "The code you entered is invalid. Try again or request a new one."
        );
        return;
      }

      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      message.success("Card verified successfully!");
      resetState();
      onExit();
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { data?: { error_note?: string } } };
      };
      setOtpError(
        err?.response?.data?.data?.error_note ||
          "The code you entered is invalid. Try again or request a new one."
      );
    }
  };

  const handleOTPResend = async () => {
    setOtpError(null);
    try {
      const values = form.getFieldsValue();
      const cardNumberWithoutSpaces = values.card_number.replace(/\s/g, "");
      const expireDateFormatted = values.expire_date.replace("/", "");

      const tokenResponse = await createCardTokenMutation.mutateAsync({
        card_number: cardNumberWithoutSpaces,
        expire_date: expireDateFormatted,
        temporary: 0,
      });

      if (tokenResponse.data.error_code === 0) {
        setVerificationId(tokenResponse.data.verification_id);
        setPhoneNumber(tokenResponse.data.phone_number || "");
        message.success("New code sent");
      }
    } catch {
      message.error("Failed to resend code");
    }
  };

  const handleInternationalClick = () => {
    setStep("stripe");
    setStripeClientSecret(null);
    createSetupIntentMutation
      .mutateAsync()
      .then((response) => {
        const secret = response?.data?.client_secret;
        if (!secret) {
          message.error("Failed to initialize card setup");
          setStep("select");
          return;
        }
        setStripeClientSecret(secret);
      })
      .catch(() => {
        setStep("select");
      });
  };

  const handleStripeSuccess = () => {
    resetState();
    onExit();
  };

  if (!open) {
    return null;
  }

  return (
    <>
      {step === "select" && (
        <PaymentMethodSelectStep
          title={t("pages.cards.addCard")}
          onClose={handleClose}
          onInternational={handleInternationalClick}
          onUzbekCards={() => setStep("uzbek-form")}
        />
      )}
      {step === "uzbek-form" && (
        <UzbekCardFormStep
          form={form}
          onBack={handleBackToSelect}
          onClose={handleClose}
          onSubmit={handleUzbekCardSubmit}
          isSubmitting={createCardTokenMutation.isPending}
        />
      )}
      {step === "otp" && (
        <div className={classes.modalInner}>
          <div className={classes.bgPatternCentered}>
            <img
              src="/Background_pattern_decorative.png"
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <OTPForm
            phoneNumber={phoneNumber}
            onConfirm={handleOTPConfirm}
            onCancel={handleClose}
            onResend={handleOTPResend}
            isLoading={confirmCardTokenMutation.isPending}
            error={otpError}
          />
        </div>
      )}
      {step === "stripe" && (
        <InternationalCardStripeStep
          stripeJs={stripeJs}
          stripeJsLoading={stripeJsLoading}
          stripeElementsOptions={stripeElementsOptions}
          stripeClientSecret={stripeClientSecret}
          isSetupIntentPending={createSetupIntentMutation.isPending}
          onBack={handleBackToSelect}
          onClose={handleClose}
          onSuccess={handleStripeSuccess}
        />
      )}
    </>
  );
}
