import { App, Checkbox, Divider, Form, Row, Typography } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { getTranslatedAuthErrorMessage } from "../../../api/utils/authError.utils";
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
    color: "var(--app-text-secondary)",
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

function Login() {
  const { t } = useTranslation();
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
  const onFinish = async (values: {
    email: string;
    password: string;
    remember_me?: boolean;
  }) => {
    try {
      setIsLoading(true);
      await login(
        values.email.trim().toLowerCase(),
        values.password,
        Boolean(values.remember_me),
      );
      message.success(t("pages.auth.login.success"));

      // Небольшая задержка, чтобы пользователь успел увидеть сообщение
      setTimeout(() => {
        // Перенаправление произойдет автоматически через PublicRoute
      }, 1000);
    } catch (error: unknown) {
      message.error(
        getTranslatedAuthErrorMessage(error, t, "pages.auth.login.error"),
      );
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
            <Typography.Text>{t("pages.auth.login.back")}</Typography.Text>
          </div>
        )}
        <AuthHeader
          title={t("pages.auth.login.title")}
          subtitle={t("pages.auth.login.subtitle")}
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
            label={t("pages.auth.login.email")}
            name="email"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: t("pages.auth.login.emailRequired") },
              {
                type: "email",
                message: t("pages.auth.login.emailInvalid"),
              },
            ]}
          >
            <Input
              placeholder={t("pages.auth.login.emailPlaceholder")}
              size="large"
            />
          </Form.Item>
          <Form.Item
            required={false}
            label={t("pages.auth.login.password")}
            name="password"
            validateTrigger="onSubmit"
            rules={[
              { required: true, message: t("pages.auth.login.passwordRequired") },
            ]}
          >
            <Input.Password
              placeholder={t("pages.auth.login.passwordPlaceholder")}
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Row justify="space-between" align="middle">
              <Form.Item
                name="remember_me"
                valuePropName="checked"
                noStyle
                initialValue={false}
              >
                <Checkbox>{t("pages.auth.login.remember30Days")}</Checkbox>
              </Form.Item>
              <Link to={Paths.FORGOT_PASSWORD}>
                <Typography.Text className="linkText">
                  {t("pages.auth.login.forgotPassword")}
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
              {isLoading
                ? t("pages.auth.login.signingIn")
                : t("pages.auth.login.signIn")}
            </Button>
          </Form.Item>
        </Form>

        <Divider className={classes.divider}>
          {t("pages.auth.login.or")}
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
              {t("pages.auth.login.signInWithGoogle")}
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
            {t("pages.auth.login.signInWithApple")}
          </Button>
        </div>

        <div className={styles.authFooter}>
          <Typography.Text className={classes.secondaryText}>
            {t("pages.auth.login.noAccount")}{" "}
          </Typography.Text>
          <Link to={Paths.SIGN_UP}>
            <Typography.Text className="linkText">
              {t("pages.auth.login.signUpLink")}
            </Typography.Text>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
