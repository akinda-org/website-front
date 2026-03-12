import { App, Divider, Form, Typography } from "antd";
import classNames from "classnames";
import { useState } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import type { RegisterRequest } from "../../../api/services/auth.type";
import { Color } from "../../../assets/colors";
import { useAppleAuth } from "../../../hooks/useAppleAuth";
import { useGoogleAuthCustomButton } from "../../../hooks/useGoogleSignIn";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { Paths } from "../../../router/paths";
import { ArrowLeftIcon, AppleIcon, GoogleIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { AuthHeader } from "../../layouts/AuthLayout/AuthHeader/AuthHeader";
import styles from "./index.module.css";

const useStyles = createUseStyles({
  passwordChecks: {
    marginTop: "-16px",
    marginBottom: "8px",
  },
  checkItem: {
    fontSize: "12px",
    alignItems: "center",
    gap: "8px",
  },
  valid: {
    color: Color.brand.solid,
  },
  invalid: {
    color: "#D0D5DD",
  },
  checkCircle: {
    fontSize: "20px",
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

export const SignUp = () => {
  const classes = useStyles();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const isMobile = useIsMobile();
  const [password, setPassword] = useState("");
  const {
    googleContainerRef,
    isGoogleLoading,
    isWebView,
    openGoogleSignInInBrowser,
  } = useGoogleAuthCustomButton();
  const { handleAppleAuth, isAppleLoading, isAppleReady } = useAppleAuth({
    mode: "signUp",
  });
  const hasMinLength = password.length >= 8;
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleSubmit = async (values: RegisterRequest) => {
    try {
      setIsLoading(true);
      const response = await register(values);

      // Check if registration was successful
      if (response.success) {
        // Redirect to verify email page with email in state
        navigate(Paths.VERIFY_EMAIL, {
          state: { email: values.email },
        });
        message.success("Registration successful! Please verify your email.");
      } else {
        message.error(
          response.error || "Registration failed. Please try again.",
        );
      }
    } catch (error) {
      console.error("Registration error:", error);
      message.error("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.authFormContainer}>
        {isMobile && (
          <div
            className={styles.mobileBackLink}
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate(Paths.HOME);
              }
            }}
          >
            <ArrowLeftIcon />
            <Typography.Text>Back</Typography.Text>
          </div>
        )}
        <AuthHeader title="Sign up" logo="/Logomark.png" isSignUp={true} />
        <Form
          className={styles.authForm}
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          validateTrigger="onSubmit"
        >
          <Form.Item
            required={false}
            label="Name"
            name="first_name"
            validateTrigger="onSubmit"
            rules={[{ required: true, message: "Please input your name!" }]}
          >
            <Input placeholder="Enter your name" size="large" />
          </Form.Item>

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
            validateTrigger={[]}
          >
            <Input.Password
              placeholder="Create a password"
              size="large"
              onChange={handlePasswordChange}
            />
          </Form.Item>

          <div className={classNames(classes.passwordChecks)}>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasMinLength,
                [classes.invalid]: !hasMinLength,
              })}
            >
              Must be at least 8 characters
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasSpecialChar,
                [classes.invalid]: !hasSpecialChar,
              })}
            >
              Must contain one special character (!@#$%^&*?/)
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasUpperCase,
                [classes.invalid]: !hasUpperCase,
              })}
            >
              Must contain one uppercase letter
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasLowerCase,
                [classes.invalid]: !hasLowerCase,
              })}
            >
              Must contain one lowercase letter
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasNumber,
                [classes.invalid]: !hasNumber,
              })}
            >
              Must contain one number
            </div>
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={isLoading}
              disabled={
                isLoading ||
                !(
                  hasMinLength &&
                  hasSpecialChar &&
                  hasUpperCase &&
                  hasNumber &&
                  hasLowerCase
                )
              }
            >
              {isLoading ? "Creating account..." : "Get started"}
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
              Sign up with Google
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
            Sign up with Apple
          </Button>
        </div>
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

export default SignUp;
