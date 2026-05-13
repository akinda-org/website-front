import { useState, useEffect, useMemo } from "react";
import { App, Form, Modal } from "antd";
import { loadStripe } from "@stripe/stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateCardToken, useConfirmCardToken } from "../../../../api/services/click.hooks";
import { useCreateSetupIntent } from "../../../../api/services/stripe.hooks";
import { cardKeys } from "../../../../api/services/card.hooks";
import { STRIPE_PUBLISHABLE_KEY } from "../../../../api/config";
import { Color } from "../../../../assets/colors";
import OTPForm from "./OTPForm";
import { useAddPaymentMethodModalStyles } from "./addPaymentMethodModal.styles";
import { PaymentMethodSelectStep } from "./PaymentMethodSelectStep";
import { UzbekCardFormStep } from "./UzbekCardFormStep";
import { InternationalCardStripeStep } from "./InternationalCardStripeStep";

const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

const stripeAppearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: Color.brand.solid,
    borderRadius: "8px",
    fontFamily: "'Inter', sans-serif",
  },
};

type ModalStep = "select" | "uzbek-form" | "otp" | "stripe";

interface AddPaymentMethodModalProps {
  open: boolean;
  onCancel: () => void;
  onCardAdded: (cardToken: string, phoneNumber: string) => void;
  onStripeCardAdded: () => void;
}

function AddPaymentMethodModal({
  open,
  onCancel,
  onCardAdded,
  onStripeCardAdded,
}: AddPaymentMethodModalProps) {
  const classes = useAddPaymentMethodModalStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<ModalStep>("select");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(
    null
  );
  const [stripeJs, setStripeJs] = useState<Stripe | null>(null);
  const [stripeJsLoading, setStripeJsLoading] = useState(false);

  /** `allowedPaymentMethodTypes` is only valid with `mode` (no clientSecret); not used here. */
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

  const resetState = () => {
    setStep("select");
    setVerificationId(null);
    setPhoneNumber("");
    setOtpError(null);
    setStripeClientSecret(null);
    setStripeJs(null);
    setStripeJsLoading(false);
    form.resetFields();
  };

  const handleClose = () => {
    resetState();
    onCancel();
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
      onCardAdded(confirmResponse.data.eps_id, phoneNumber);
      resetState();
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
    onStripeCardAdded();
  };

  const modalWidth =
    step === "otp"
      ? "min(600px, calc(100vw - 24px))"
      : "min(480px, calc(100vw - 24px))";

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={modalWidth}
      centered
      closable={false}
      destroyOnClose
      className={classes.modal}
      afterClose={resetState}
    >
      {step === "select" && (
        <PaymentMethodSelectStep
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
    </Modal>
  );
}

export default AddPaymentMethodModal;
