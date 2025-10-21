import { Form, Typography, Input as AntdInput, App } from "antd";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import styles from "./index.module.css";
import { AuthHeader } from "../../layouts/AuthLayout/AuthHeader/AuthHeader";
import { useAuth } from "../../../api/auth/AuthProvider";

const { OTP } = AntdInput;

export const VerifyEmail = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyEmail } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [otpValue, setOtpValue] = useState("");

  // Get email from navigation state
  const email = location.state?.email || "";

  // Timer for resend button
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  // Redirect if no email
  useEffect(() => {
    if (!email) {
      message.error("No email provided. Please sign up first.");
      navigate(Paths.SIGN_UP);
    }
  }, [email, navigate]);

  const handleVerify = async () => {
    if (!otpValue || otpValue.length !== 6) {
      message.error("Please enter a valid 6-digit code");
      return;
    }

    try {
      setIsLoading(true);
      console.log("Verifying email:", email, "with OTP:", otpValue);

      await verifyEmail({
        email,
        otp: otpValue,
      });

      console.log("Verification successful, navigating to home...");
      message.success("Email verified successfully! Welcome to Akinda!");
      navigate(Paths.HOME);
    } catch (error: any) {
      console.error("Verification error details:", {
        error,
        response: error?.response,
        data: error?.response?.data,
        message: error?.message,
      });

      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Verification failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      // TODO: Implement resend OTP API call
      message.success("Verification code resent to your email");
      setResendTimer(60);
      setCanResend(false);
    } catch (error) {
      message.error("Failed to resend code. Please try again.");
      console.error("Resend error:", error);
    }
  };

  const handleOtpChange = (value: string) => {
    setOtpValue(value);

    // Auto-submit when 6 digits entered
    if (value.length === 6) {
      form.setFieldsValue({ otp: value });
    }
  };

  return (
    <div>
      <div className={styles.authFormContainer}>
        <AuthHeader
          title="Verify your email"
          subtitle="We sent a verification code to"
          email={email}
          logo="/Logomark.png"
        />
        <Form className={styles.authForm} layout="vertical" form={form}>
          <Form.Item
            name="otp"
            rules={[
              { required: true, message: "Please enter verification code!" },
              { len: 6, message: "Code must be 6 digits!" },
            ]}
          >
            <div className={styles.otpContainer}>
              <OTP
                length={6}
                size="large"
                value={otpValue}
                onChange={handleOtpChange}
                disabled={isLoading}
                autoFocus
              />
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              size="large"
              block
              loading={isLoading}
              disabled={isLoading || otpValue.length !== 6}
              onClick={handleVerify}
            >
              {isLoading ? "Verifying..." : "Verify email"}
            </Button>
          </Form.Item>

          <div className={styles.resendContainer}>
            <Typography.Text className={styles.resendText}>
              Didn't receive the code?{" "}
            </Typography.Text>
            <button
              className={styles.resendButton}
              onClick={handleResend}
              disabled={!canResend}
            >
              {canResend ? "Resend code" : `Resend in ${resendTimer}s`}
            </button>
          </div>
        </Form>
        <div className={styles.authFooter}>
          <Typography.Text>Already have an account? </Typography.Text>
          <Link to={Paths.LOGIN}>
            <Typography.Text className="linkText">Log in</Typography.Text>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
