import { App, Divider, Form, Typography } from "antd";
import classNames from "classnames";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import type { RegisterRequest } from "../../../api/services/auth.type";
import {
  getTranslatedAuthErrorMessage,
  translateAuthApiMessage,
} from "../../../api/utils/authError.utils";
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
    color: "var(--app-brand)",
  },
  invalid: {
    color: "var(--app-text-muted)",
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
      borderColor: "var(--app-border)",
    },
    "& .ant-divider-inner-text": {
      color: "var(--app-text-muted)",
      fontSize: "14px",
    },
  },
});

export const SignUp = () => {
  const { t } = useTranslation();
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
      const normalizedEmail = values.email.trim().toLowerCase();
      const response = await register({ ...values, email: normalizedEmail });

      // Check if registration was successful
      if (response.success) {
        // Redirect to verify email page with email in state
        navigate(Paths.VERIFY_EMAIL, {
          state: { email: normalizedEmail },
        });
        message.success(t("pages.auth.signUp.success"));
      } else {
        message.error(
          translateAuthApiMessage(
            response.message || response.error || response.data?.message,
            t,
            "pages.auth.signUp.errorGeneric",
          ),
        );
      }
    } catch (error) {
      console.error("Registration error:", error);
      message.error(
        getTranslatedAuthErrorMessage(
          error,
          t,
          "pages.auth.signUp.errorGeneric",
        ),
      );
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
            <Typography.Text>{t("pages.auth.signUp.back")}</Typography.Text>
          </div>
        )}
        <AuthHeader
          title={t("pages.auth.signUp.title")}
          logo="/Logomark.png"
          isSignUp={true}
        />
        <Form
          className={styles.authForm}
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          validateTrigger="onSubmit"
        >
          <Form.Item
            required={false}
            label={t("pages.auth.signUp.name")}
            name="first_name"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: t("pages.auth.signUp.nameRequired") },
            ]}
          >
            <Input
              placeholder={t("pages.auth.signUp.namePlaceholder")}
              size="large"
            />
          </Form.Item>

          <Form.Item
            required={false}
            label={t("pages.auth.login.email")}
            name="email"
            validateTrigger="onSubmit"
            rules={[
              {
                required: true,
                message: t("pages.auth.login.emailRequired"),
              },
              {
                type: "email",
                message: t("pages.auth.login.emailInvalid"),
              },
            ]}
          >
            <Input
              placeholder={t("pages.auth.signUp.emailPlaceholder")}
              size="large"
            />
          </Form.Item>

          <Form.Item
            required={false}
            label={t("pages.auth.login.password")}
            name="password"
            validateTrigger={[]}
          >
            <Input.Password
              placeholder={t("pages.auth.signUp.passwordPlaceholder")}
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
              {t("pages.auth.signUp.passwordMin")}
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasSpecialChar,
                [classes.invalid]: !hasSpecialChar,
              })}
            >
              {t("pages.auth.signUp.passwordSpecial")}
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasUpperCase,
                [classes.invalid]: !hasUpperCase,
              })}
            >
              {t("pages.auth.signUp.passwordUpper")}
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasLowerCase,
                [classes.invalid]: !hasLowerCase,
              })}
            >
              {t("pages.auth.signUp.passwordLower")}
            </div>
            <div
              className={classNames(classes.checkItem, {
                [classes.valid]: hasNumber,
                [classes.invalid]: !hasNumber,
              })}
            >
              {t("pages.auth.signUp.passwordNumber")}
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

        <Divider className={classes.divider}>
          {t("pages.auth.signUp.or")}
        </Divider>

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
              {t("pages.auth.signUp.signUpWithGoogle")}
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
            {t("pages.auth.signUp.signUpWithApple")}
          </Button>
        </div>
        <div className={styles.authFooter}>
          <Typography.Text>{t("pages.auth.signUp.hasAccount")} </Typography.Text>
          <Link to={Paths.LOGIN}>
            <Typography.Text className="linkText">
              {t("pages.auth.signUp.logInLink")}
            </Typography.Text>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
