import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/CustomAntdComponents/Button";
import { ArrowLeftIcon } from "../../../assets/icons";
import { Paths } from "../../../router/paths";
import styles from "./index.module.css";

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate(Paths.HOME);
  };

  return (
    <div className={styles.container}>
      <div className={styles.background404}>
        <div className={styles.text404}>404</div>
      </div>
      <div className={styles.content}>
        <h1 className={styles.heading}>We lost this page</h1>
        <p className={styles.supportingText}>
          The page you are looking for doesn't exist or has been moved.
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

export default NotFound;
