import React from "react";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { Button } from "../CustomAntdComponents/Button";
import { Paths } from "../../../router/paths";
import styles from "./LockDisplay.module.css";

interface LockDisplayProps {
  text?: string;
  buttonText?: string;
  height?: string;
}

export const LockDisplay: React.FC<LockDisplayProps> = ({
  text = "Please login to access this content",
  buttonText = "Login",
  height = "calc(100vh - 150px)",
}) => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate(Paths.LOGIN);
  };

  return (
    <div className={styles.wrapper} style={{ height }}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <LockOutlined className={styles.icon} />
        </div>
        <div className={styles.textWrapper}>
          <p className={styles.text}>{text}</p>
          <Button
            type="primary"
            size="large"
            onClick={handleLoginClick}
            className={styles.button}
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};
