import { App, Checkbox, Divider, Form, Row, Typography } from "antd";
import { useState } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../api/auth/AuthProvider";
import { Color } from "../../../assets/colors";
import { useAppleAuth } from "../../../hooks/useAppleAuth";
import { useGoogleAuthCustomButton } from "../../../hooks/useGoogleSignIn";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { Paths } from "../../../router/paths";
import { ArrowLeftIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { AuthHeader } from "../../layouts/AuthLayout/AuthHeader/AuthHeader";
import styles from "./index.module.css";
import { AppleIcon, GoogleIcon } from "../../../assets/icons";

const useStyles = createUseStyles({
  secondaryText: {
    color: Color.text.tertiary[600],
  },
  googleButtonContainer: {
    marginBottom: "24px",
    display: "flex",
    justifyContent: "center",
  },
  googleButtonHidden: {
    position: "absolute",
    left: "-9999px",
    top: "0",
    opacity: 0,
    pointerEvents: "none",
  },
  divider: {
    margin: "24px 0",
    "&::before, &::after": {
      borderColor: "#E9EAEB",
    },
    "& .ant-divider-inner-text": {
      color: "#717680",
      fontSize: "14px",
    },
  },
});

interface LoginErrorResponseBody {
  error?: string;
  message?: string;
  data?: {
    remaining_attempts?: number;
  };
}

function getLoginErrorMessage(
  responseData: unknown,
  axiosMessage: string | undefined,
  fallbackMessage: string,
): string {
  if (!responseData || typeof responseData !== "object") {
    return axiosMessage?.trim() || fallbackMessage;
  }
  const body = responseData as LoginErrorResponseBody;
  const serverText =
    (typeof body.error === "string" && body.error.trim()) ||
    (typeof body.message === "string" && body.message.trim()) ||
    "";
  if (!serverText) {
    return axiosMessage?.trim() || fallbackMessage;
  }
  const remaining = body.data?.remaining_attempts;
  if (typeof remaining === "number" && remaining >= 0) {
    const suffix =
      remaining === 1
        ? " (1 attempt remaining)"
        : ` (${remaining} attempts remaining)`;
    return `${serverText}${suffix}`;
  }
  return serverText;
}

function Login() {
  const { login } = useAuth();
  const { message } = App.useApp();
  const classes = useStyles();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [isLoading, setIsLoading] = useState(false);
  const {
    googleContainerRef,
    isGoogleLoading,
    isWebView,
    openGoogleSignInInBrowser,
  } = useGoogleAuthCustomButton();
  const { handleAppleAuth, isAppleLoading, isAppleReady } = useAppleAuth({
    mode: "signIn",
  });

  interface LoginFormValues {
    email: string;
    password: string;
    remember_me?: boolean;
  }

  const onFinish = async (values: LoginFormValues) => {
    try {
      setIsLoading(true);
      await login(values.email, values.password, Boolean(values.remember_me));
      message.success("Login successful! Welcome back!");

      // Небольшая задержка, чтобы пользователь успел увидеть сообщение
      setTimeout(() => {
        // Перенаправление произойдет автоматически через PublicRoute
      }, 1000);
    } catch (error: unknown) {
      const fallbackMessage =
        "Login failed. Please check your credentials and try again.";

      if (axios.isAxiosError(error)) {
        message.error(
          getLoginErrorMessage(error.response?.data, error.message, fallbackMessage),
        );
      } else if (error instanceof Error) {
        message.error(error.message || fallbackMessage);
      } else {
        message.error(fallbackMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackClick = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(Paths.HOME);
    }
  };

  return (
    <div>
      <div className={styles.authFormContainer}>
        {isMobile && (
          <div className={styles.mobileBackLink} onClick={handleBackClick}>
            <ArrowLeftIcon />
            <Typography.Text>Back</Typography.Text>
          </div>
        )}
        <AuthHeader
          title="Welcome Back"
          subtitle="Welcome back! Please enter your details."
          logo="/Logomark.png"
        />
        <Form
          className={styles.authForm}
          layout="vertical"
          onFinish={onFinish}
          validateTrigger="onSubmit"
        >
          <Form.Item
            required={false}
            label="Email"
            name="email"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: "Please input your email!" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input placeholder="Enter your email" size="large" />
          </Form.Item>
          <Form.Item
            required={false}
            label="Password"
            name="password"
            validateTrigger="onSubmit"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password placeholder="Enter your password" size="large" />
          </Form.Item>

          <Form.Item>
            <Row justify="space-between" align="middle">
              <Form.Item
                name="remember_me"
                valuePropName="checked"
                noStyle
                initialValue={false}
              >
                <Checkbox>Remember for 30 days</Checkbox>
              </Form.Item>
              <Link to={Paths.FORGOT_PASSWORD}>
                <Typography.Text className="linkText">
                  Forgot password
                </Typography.Text>
              </Link>
            </Row>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </Form.Item>
        </Form>

        <Divider className={classes.divider}>or</Divider>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            marginBottom: "20px",
          }}
        >
          <div style={{ position: "relative", width: "100%", height: 40 }}>
            {!isWebView && (
              <div
                ref={googleContainerRef}
                className="originalGoogleButton"
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  zIndex: 2,
                  pointerEvents: "auto",
                }}
              />
            )}
            <Button
              variant="outlined"
              block
              size="large"
              loading={isGoogleLoading}
              style={{ height: 40 }}
              icon={<GoogleIcon />}
              onClick={isWebView ? openGoogleSignInInBrowser : undefined}
            >
              Sign in with Google
            </Button>
          </div>

          <Button
            variant="outlined"
            block
            size="large"
            loading={isAppleLoading}
            disabled={isAppleLoading || !isAppleReady}
            style={{ height: 40 }}
            icon={<AppleIcon />}
            onClick={handleAppleAuth}
          >
            Sign in with Apple
          </Button>
        </div>

        <div className={styles.authFooter}>
          <Typography.Text className={classes.secondaryText}>
            Don't have an account?{" "}
          </Typography.Text>
          <Link to={Paths.SIGN_UP}>
            <Typography.Text className="linkText">Sign up</Typography.Text>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
