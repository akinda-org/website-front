import { useRef, useState, useEffect, useCallback } from "react";
import { createUseStyles } from "react-jss";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Color } from "../../../../assets/colors";

const RESEND_TIMEOUT_SECONDS = 60;

const MOBILE_MAX = 480;

const useStyles = createUseStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
    position: "relative",
    zIndex: 1,
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
    padding: "24px 24px 0",
    width: "100%",
    boxSizing: "border-box",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      gap: 12,
      padding: "20px 16px 0",
    },
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    backgroundColor: "#f4ebff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    alignItems: "center",
    textAlign: "center",
    width: "100%",
  },
  title: {
    fontSize: 16,
    fontWeight: 600,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
    maxWidth: "100%",
    wordBreak: "break-word" as const,
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 15,
      lineHeight: "22px",
    },
  },
  subtitle: {
    fontSize: 14,
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
    margin: 0,
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 13,
      lineHeight: "18px",
    },
  },
  spacer: {
    height: 20,
    width: "100%",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      height: 16,
    },
  },
  inputSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
    padding: "0 24px",
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      padding: "0 16px",
      gap: 10,
    },
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    justifyContent: "center",
    width: "100%",
    maxWidth: "100%",
    flexWrap: "nowrap" as const,
    boxSizing: "border-box",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      gap: 6,
    },
    "@media (max-width: 360px)": {
      gap: 4,
    },
  },
  megaInput: {
    width: 80,
    minWidth: 80,
    minHeight: 80,
    boxSizing: "border-box" as const,
    borderRadius: 12,
    border: "1px solid #d5d7da",
    boxShadow: "0px 1px 2px 0px rgba(10,13,18,0.05)",
    fontSize: 48,
    fontWeight: 500,
    textAlign: "center",
    color: "#d5d7da",
    outline: "none",
    padding: 8,
    caretColor: "transparent",
    fontFamily: "'Inter', sans-serif",
    letterSpacing: "-0.96px",
    lineHeight: "60px",
    transition: "border-color 0.15s ease, box-shadow 0.15s ease, color 0.15s ease",
    backgroundColor: "white",
    flexShrink: 0,
    "&::placeholder": {
      color: "#d5d7da",
    },
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      width: 44,
      minWidth: 44,
      maxWidth: 44,
      minHeight: 48,
      height: 48,
      borderRadius: 8,
      fontSize: 22,
      lineHeight: "28px",
      letterSpacing: "-0.44px",
      padding: 4,
    },
    "@media (max-width: 360px)": {
      width: 40,
      minWidth: 40,
      maxWidth: 40,
      minHeight: 44,
      height: 44,
      fontSize: 20,
      lineHeight: "26px",
    },
  },
  megaInputFilled: {
    borderWidth: 2,
    borderColor: Color.brand[500],
    color: Color.brand.solid,
  },
  megaInputFocused: {
    borderWidth: 2,
    borderColor: Color.brand[500],
    boxShadow: `0px 1px 2px 0px rgba(10,13,18,0.05), 0 0 0 2px white, 0 0 0 4px ${Color.brand[500]}`,
  },
  megaInputFilledFocused: {
    borderWidth: 2,
    borderColor: Color.brand[500],
    color: Color.brand.solid,
    boxShadow: `0px 1px 2px 0px rgba(10,13,18,0.05), 0 0 0 2px white, 0 0 0 4px ${Color.brand[500]}`,
  },
  megaInputError: {
    borderWidth: "2px !important",
    borderColor: "#f04438 !important",
    color: "#d92d20 !important",
    boxShadow: "0px 1px 2px 0px rgba(10,13,18,0.05) !important",
  },
  dash: {
    fontSize: 60,
    fontWeight: 500,
    color: "#d5d7da",
    lineHeight: "72px",
    letterSpacing: "-1.2px",
    fontFamily: "'Inter', sans-serif",
    userSelect: "none" as const,
    flexShrink: 0,
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 20,
      lineHeight: "48px",
      letterSpacing: "-0.4px",
    },
  },
  timerText: {
    fontSize: 16,
    fontWeight: 500,
    lineHeight: "24px",
    color: "#535862",
    textAlign: "center",
    margin: 0,
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 14,
      lineHeight: "20px",
    },
  },
  timerBold: {
    fontWeight: 700,
  },
  resendLink: {
    fontSize: 16,
    fontWeight: 500,
    lineHeight: "24px",
    color: Color.brand.solid,
    textAlign: "center",
    textDecoration: "underline",
    cursor: "pointer",
    border: "none",
    background: "none",
    padding: 0,
    margin: 0,
    fontFamily: "'Inter', sans-serif",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 14,
      lineHeight: "20px",
    },
  },
  errorText: {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    color: "#d92d20",
    textAlign: "center",
    width: "100%",
    margin: 0,
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      fontSize: 13,
      lineHeight: "18px",
    },
  },
  actions: {
    display: "flex",
    gap: 12,
    padding: "32px 24px 24px",
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
    [`@media (max-width: ${MOBILE_MAX}px)`]: {
      padding: "24px 16px 20px",
      gap: 8,
    },
  },
  actionButton: {
    flex: 1,
  },
});

interface OTPFormProps {
  phoneNumber: string;
  onConfirm: (otp: string) => void;
  onCancel: () => void;
  onResend?: () => void;
  isLoading?: boolean;
  error?: string | null;
}

const OTP_LENGTH = 6;

function OTPForm({
  phoneNumber,
  onConfirm,
  onCancel,
  onResend,
  isLoading = false,
  error = null,
}: OTPFormProps) {
  const classes = useStyles();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number | null>(0);
  const [countdown, setCountdown] = useState(RESEND_TIMEOUT_SECONDS);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      const digit = value.replace(/\D/g, "").slice(-1);
      setDigits((prev) => {
        const next = [...prev];
        next[index] = digit;
        return next;
      });
      if (digit && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    []
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        if (digits[index]) {
          setDigits((prev) => {
            const next = [...prev];
            next[index] = "";
            return next;
          });
        } else if (index > 0) {
          inputRefs.current[index - 1]?.focus();
          setDigits((prev) => {
            const next = [...prev];
            next[index - 1] = "";
            return next;
          });
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [digits]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    const newDigits = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((d, i) => {
      newDigits[i] = d;
    });
    setDigits(newDigits);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  }, []);

  const handleResend = () => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setCountdown(RESEND_TIMEOUT_SECONDS);
    inputRefs.current[0]?.focus();
    onResend?.();
  };

  const otpValue = digits.join("");
  const isComplete = digits.every((d) => d !== "");
  const hasError = !!error;

  const getInputStyle = (index: number): string => {
    const base = classes.megaInput;
    if (hasError && digits[index]) return `${base} ${classes.megaInputError}`;
    if (digits[index] && focusedIndex === index)
      return `${base} ${classes.megaInputFilledFocused}`;
    if (digits[index]) return `${base} ${classes.megaInputFilled}`;
    if (focusedIndex === index) return `${base} ${classes.megaInputFocused}`;
    return base;
  };

  const renderInputs = () => {
    const elements: React.ReactNode[] = [];
    for (let i = 0; i < OTP_LENGTH; i++) {
      if (i === 3) {
        elements.push(
          <span key="dash" className={classes.dash}>
            -
          </span>
        );
      }
      elements.push(
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i]}
          placeholder="0"
          className={getInputStyle(i)}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={() => setFocusedIndex(i)}
          onBlur={() => setFocusedIndex(null)}
          onPaste={handlePaste}
          disabled={isLoading}
          autoComplete="one-time-code"
        />
      );
    }
    return elements;
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <div className={classes.iconCircle}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2 7L10.1649 12.7154C10.8261 13.1783 11.1567 13.4097 11.5163 13.4993C11.8339 13.5785 12.1661 13.5785 12.4837 13.4993C12.8433 13.4097 13.1739 13.1783 13.8351 12.7154L22 7M6.8 20H17.2C18.8802 20 19.7202 20 20.362 19.673C20.9265 19.3854 21.3854 18.9265 21.673 18.362C22 17.7202 22 16.8802 22 15.2V8.8C22 7.11984 22 6.27976 21.673 5.63803C21.3854 5.07354 20.9265 4.6146 20.362 4.32698C19.7202 4 18.8802 4 17.2 4H6.8C5.11984 4 4.27976 4 3.63803 4.32698C3.07354 4.6146 2.6146 5.07354 2.32698 5.63803C2 6.27976 2 7.11984 2 8.8V15.2C2 16.8802 2 17.7202 2.32698 18.362C2.6146 18.9265 3.07354 19.3854 3.63803 19.673C4.27976 20 5.11984 20 6.8 20Z"
              stroke={Color.brand.solid}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className={classes.textGroup}>
          <p className={classes.title}>
            We've sent a code to {phoneNumber}
          </p>
          <p className={classes.subtitle}>Please check your phone.</p>
        </div>
      </div>

      <div className={classes.spacer} />

      <div className={classes.inputSection}>
        <div className={classes.inputRow}>{renderInputs()}</div>

        {hasError && <p className={classes.errorText}>{error}</p>}

        {!hasError && countdown > 0 && (
          <p className={classes.timerText}>
            Resend code in <span className={classes.timerBold}>{countdown}</span>
            s
          </p>
        )}

        {!hasError && countdown === 0 && (
          <button
            type="button"
            className={classes.resendLink}
            onClick={handleResend}
          >
            Resend code
          </button>
        )}

        {hasError && (
          <button
            type="button"
            className={classes.resendLink}
            onClick={handleResend}
            style={{ marginTop: 4 }}
          >
            Resend code
          </button>
        )}
      </div>

      <div className={classes.actions}>
        <Button
          type="default"
          size="large"
          block
          onClick={onCancel}
          disabled={isLoading}
          className={classes.actionButton}
        >
          Cancel
        </Button>
        <Button
          type="primary"
          size="large"
          block
          onClick={() => onConfirm(otpValue)}
          disabled={!isComplete || isLoading}
          loading={isLoading}
          className={classes.actionButton}
        >
          Confirm
        </Button>
      </div>
    </div>
  );
}

export default OTPForm;
