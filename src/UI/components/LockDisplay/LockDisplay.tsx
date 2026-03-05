import React from "react";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { Button } from "../CustomAntdComponents/Button";
import { Paths } from "../../../router/paths";
import styles from "./LockDisplay.module.css";

export const LOCK_DISPLAY_402 = {
  text: "You have reached your limit, upgrade to get more",
  buttonText: "Upgrade Now",
} as const;

interface LockDisplayProps {
  text?: string;
  buttonText?: string;
  height?: string;
  /** When 402, shows upgrade limit message and navigates to subscription matrix */
  status?: 401 | 402;
}

export const LockDisplay: React.FC<LockDisplayProps> = ({
  text,
  buttonText,
  height = "calc(100vh - 150px)",
  status,
}) => {
  const navigate = useNavigate();

  const isUpgrade = status === 402;
  const displayText =
    text ??
    (isUpgrade ? LOCK_DISPLAY_402.text : "Please login to access this content");
  const displayButtonText =
    buttonText ?? (isUpgrade ? LOCK_DISPLAY_402.buttonText : "Login");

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
          <p className={styles.text}>{displayText}</p>
          <Button
            type="primary"
            size="large"
            onClick={handleClick}
            className={styles.button}
          >
            {displayButtonText}
          </Button>
        </div>
      </div>
    </div>
  );
};
