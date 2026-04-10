import { useState } from "react";
import { App, Form, Modal } from "antd";
import { createUseStyles } from "react-jss";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { useCreateCardToken, useConfirmCardToken } from "../../../../api/services/click.hooks";
import { useQueryClient } from "@tanstack/react-query";
import { cardKeys } from "../../../../api/services/card.hooks";
import { Color } from "../../../../assets/colors";
import OTPForm from "./OTPForm";

type ModalStep = "select" | "uzbek-form" | "otp";

const useStyles = createUseStyles({
  modal: {
    "& .ant-modal-content": {
      padding: 0,
      borderRadius: 16,
      overflow: "hidden",
    },
    "& .ant-modal-body": {
      padding: 0,
    },
  },
  modalInner: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    overflow: "hidden",
  },
  bgPattern: {
    position: "absolute",
    top: -120,
    left: -120,
    width: 336,
    height: 336,
    zIndex: 0,
    pointerEvents: "none",
    opacity: 0.5,
  },
  bgPatternCentered: {
    position: "absolute",
    top: -120,
    left: "50%",
    transform: "translateX(-50%)",
    width: 336,
    height: 336,
    zIndex: 0,
    pointerEvents: "none",
    opacity: 0.5,
  },

  // Select step
  selectHeader: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: "24px 24px 0",
    width: "100%",
    zIndex: 1,
  },
  featuredIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    border: `1px solid ${Color.border.primary}`,
    boxShadow: "0px 1px 2px 0px rgba(10,13,18,0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    flexShrink: 0,
  },
  featuredIconClickable: {
    cursor: "pointer",
    "&:hover": {
      borderColor: Color.brand.solid,
    },
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 44,
    height: 44,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    border: "none",
    background: "none",
    cursor: "pointer",
    padding: 8,
    zIndex: 2,
    "&:hover": {
      backgroundColor: "#f9fafb",
    },
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 600,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
  },
  spacer: {
    height: 20,
    width: "100%",
  },

  // Option cards
  optionsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    padding: "0 24px",
    width: "100%",
    position: "relative",
    zIndex: 1,
  },
  optionCard: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: 16,
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: 12,
    backgroundColor: "white",
    cursor: "pointer",
    transition: "all 0.2s ease",
    width: "100%",
    textAlign: "left",
    "&:hover": {
      borderColor: Color.brand.solid,
      backgroundColor: "#f9fafb",
    },
  },
  optionContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    color: Color.text.secondary[700],
    margin: 0,
  },
  optionSubtitle: {
    fontSize: 14,
    fontWeight: 400,
    lineHeight: "20px",
    color: Color.text.tertiary[600],
    margin: 0,
  },
  chevron: {
    flexShrink: 0,
    color: Color.text.quaternary[500],
  },
  selectFooter: {
    height: 40,
    width: "100%",
  },

  // Uzbek card form
  formContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: "0 24px",
    width: "100%",
    position: "relative",
    zIndex: 1,
  },
  formRow: {
    display: "flex",
    gap: 16,
    width: "100%",
  },
  cardNumberField: {
    flex: 1,
  },
  expiryField: {
    width: 112,
    flexShrink: 0,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    color: Color.text.secondary[700],
    marginBottom: 6,
    display: "block",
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

interface AddPaymentMethodModalProps {
  open: boolean;
  onCancel: () => void;
  onCardAdded: (cardToken: string, phoneNumber: string) => void;
  onInternationalCardSelect: () => void;
}

function AddPaymentMethodModal({
  open,
  onCancel,
  onCardAdded,
  onInternationalCardSelect,
}: AddPaymentMethodModalProps) {
  const classes = useStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<ModalStep>("select");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [otpError, setOtpError] = useState<string | null>(null);

  const createCardTokenMutation = useCreateCardToken();
  const confirmCardTokenMutation = useConfirmCardToken();

  const resetState = () => {
    setStep("select");
    setVerificationId(null);
    setPhoneNumber("");
    setOtpError(null);
    form.resetFields();
  };

  const handleClose = () => {
    resetState();
    onCancel();
  };

  const handleBackToSelect = () => {
    setStep("select");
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
      const err = error as { response?: { data?: { data?: { error_note?: string } } } };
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
    resetState();
    onInternationalCardSelect();
  };

  const modalWidth = step === "otp" ? 600 : 480;

  const renderSelectStep = () => (
    <div className={classes.modalInner}>
      <div className={classes.bgPattern}>
        <img
          src="/Background_pattern_decorative.png"
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <div className={classes.selectHeader}>
        <div className={classes.featuredIcon}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22 10H2M2 8.2L2 15.8C2 16.9201 2 17.4802 2.21799 17.908C2.40973 18.2843 2.71569 18.5903 3.09202 18.782C3.51984 19 4.0799 19 5.2 19H18.8C19.9201 19 20.4802 19 20.908 18.782C21.2843 18.5903 21.5903 18.2843 21.782 17.908C22 17.4802 22 16.9201 22 15.8V8.2C22 7.0799 22 6.51984 21.782 6.09202C21.5903 5.71569 21.2843 5.40973 20.908 5.21799C20.4802 5 19.9201 5 18.8 5H5.2C4.0799 5 3.51984 5 3.09202 5.21799C2.71569 5.40973 2.40973 5.71569 2.21799 6.09202C2 6.51984 2 7.07989 2 8.2Z"
              stroke="#414651"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className={classes.modalTitle}>Add new payment method</p>
      </div>

      <button
        type="button"
        className={classes.closeButton}
        onClick={handleClose}
        aria-label="Close"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#414651"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className={classes.spacer} />

      <div className={classes.optionsContainer}>
        <button
          type="button"
          className={classes.optionCard}
          onClick={handleInternationalClick}
        >
          <div className={classes.optionContent}>
            <p className={classes.optionTitle}>International Cards</p>
            <p className={classes.optionSubtitle}>
              Visa, Mastercard, American Express
            </p>
          </div>
          <ChevronRight />
        </button>

        <button
          type="button"
          className={classes.optionCard}
          onClick={() => setStep("uzbek-form")}
        >
          <div className={classes.optionContent}>
            <p className={classes.optionTitle}>Uzbekistan Cards</p>
            <p className={classes.optionSubtitle}>Uzcard, Humo</p>
          </div>
          <ChevronRight />
        </button>
      </div>

      <div className={classes.selectFooter} />
    </div>
  );

  const renderUzbekFormStep = () => (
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
          onClick={handleBackToSelect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleBackToSelect()}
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
        <p className={classes.modalTitle}>Add new payment method</p>
      </div>

      <div className={classes.spacer} />

      <Form form={form} layout="vertical" className={classes.formContainer}>
        <div className={classes.formRow}>
          <Form.Item
            name="card_number"
            className={classes.cardNumberField}
            label={<span className={classes.fieldLabel}>Card number</span>}
            rules={[
              { required: true, message: "Please enter card number" },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const digitsOnly = value.replace(/\s/g, "");
                  if (digitsOnly.length < 13 || digitsOnly.length > 19) {
                    return Promise.reject(
                      new Error("Card number must be 13-19 digits")
                    );
                  }
                  if (!/^\d+$/.test(digitsOnly)) {
                    return Promise.reject(
                      new Error("Card number must contain only digits")
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="0000 0000 0000 0000"
              maxLength={23}
              onChange={(e) => {
                const value = e.target.value.replace(/\s/g, "");
                const formatted =
                  value.match(/.{1,4}/g)?.join(" ") || value;
                form.setFieldValue("card_number", formatted);
              }}
            />
          </Form.Item>

          <Form.Item
            name="expire_date"
            className={classes.expiryField}
            label={<span className={classes.fieldLabel}>Expiry</span>}
            rules={[
              { required: true, message: "Required" },
              {
                pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
                message: "MM/YY",
              },
            ]}
          >
            <Input
              placeholder="00/00"
              maxLength={5}
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, "");
                if (value.length >= 2) {
                  value = value.slice(0, 2) + "/" + value.slice(2, 4);
                }
                form.setFieldValue("expire_date", value);
              }}
            />
          </Form.Item>
        </div>
      </Form>

      <div className={classes.formActions}>
        <Button
          type="default"
          size="large"
          block
          onClick={handleClose}
          disabled={createCardTokenMutation.isPending}
          className={classes.formActionBtn}
        >
          Cancel
        </Button>
        <Button
          type="primary"
          size="large"
          block
          onClick={handleUzbekCardSubmit}
          loading={createCardTokenMutation.isPending}
          className={classes.formActionBtn}
        >
          Confirm
        </Button>
      </div>
    </div>
  );

  const renderOTPStep = () => (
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
  );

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
      {step === "select" && renderSelectStep()}
      {step === "uzbek-form" && renderUzbekFormStep()}
      {step === "otp" && renderOTPStep()}
    </Modal>
  );
}

function ChevronRight() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 18L15 12L9 6"
        stroke="#717680"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default AddPaymentMethodModal;
