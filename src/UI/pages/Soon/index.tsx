import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/CustomAntdComponents/Button";
import { ArrowLeftIcon } from "../../../assets/icons";
import { Paths } from "../../../router/paths";
import styles from "./index.module.css";

export const Soon: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate(Paths.HOME);
  };

  return (
    <div className={styles.container}>
      <div className={styles.backgroundSoon}>
        <div className={styles.textSoon}>Soon</div>
      </div>
      <div className={styles.content}>
        <h1 className={styles.heading}>Coming Soon</h1>
        <p className={styles.supportingText}>
          We're working on something exciting! This feature will be available
          soon.
        </p>
        <div className={styles.actions}>
          <Button
            type="default"
            size="large"
            onClick={handleGoBack}
            className={styles.backButton}
          >
            <ArrowLeftIcon />
            Go back
          </Button>
          <Button type="primary" size="large" onClick={handleGoHome}>
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Soon;

