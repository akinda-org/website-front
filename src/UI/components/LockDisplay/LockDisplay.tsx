import React from "react";
import { LockOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button } from "../CustomAntdComponents/Button";
import { Paths } from "../../../router/paths";
import { useIsIOS } from "../../../hooks/useIsIOS";
import styles from "./LockDisplay.module.css";

interface LockDisplayProps {
  /** Optional heading shown above the body text (e.g. locked stock ticker). */
  title?: string;
  text?: string;
  buttonText?: string;
  height?: string;
  /** When 402, shows upgrade limit message and navigates to subscription matrix */
  status?: 401 | 402;
  /** When provided, shows a "Watch Demo" button linking to this URL */
  demoUrl?: string;
}

export const LockDisplay: React.FC<LockDisplayProps> = ({
  title,
  text,
  buttonText,
  height = "calc(100vh - 150px)",
  status,
  demoUrl,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isIOS = useIsIOS();

  const isUpgrade = status === 402;
  const hideUpgradeCta = isUpgrade && isIOS;
  const displayText =
    text ??
    (isUpgrade
      ? t("pages.lockDisplay.upgradePrompt")
      : t("pages.lockDisplay.loginPrompt"));
  const displayButtonText =
    buttonText ??
    (isUpgrade
      ? t("pages.lockDisplay.upgradeButton")
      : t("pages.lockDisplay.loginButton"));

  const handleClick = () => {
    if (isUpgrade) {
      navigate(Paths.SUBSCRIPTIONS);
    } else {
      navigate(Paths.LOGIN);
    }
  };

  return (
    <div className={styles.wrapper} style={{ height }}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <LockOutlined className={styles.icon} />
        </div>
        <div className={styles.textWrapper}>
          {title && <h2 className={styles.title}>{title}</h2>}
          <p className={styles.text}>{displayText}</p>
          {!hideUpgradeCta && (
            <Button
              type="primary"
              size="large"
              onClick={handleClick}
              className={`${styles.button} ${demoUrl ? styles.buttonSized : ""}`}
            >
              {displayButtonText}
            </Button>
          )}
          {demoUrl && (
            <Button
              type="default"
              size="large"
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.demoButton}
            >
              {t("pages.lockDisplay.watchDemo")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
