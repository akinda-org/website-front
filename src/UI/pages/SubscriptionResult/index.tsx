import { CheckCircleOutlined } from "@ant-design/icons";
import { Typography } from "antd";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import styles from "./index.module.css";
import { trackEvent } from "../../../analytics/amplitude";

const { Title, Text } = Typography;

function SubscriptionResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const success = location.state?.success as boolean | undefined;
  const planName = location.state?.planName as string | undefined;

  useEffect(() => {
    trackEvent("Subscription Result Viewed", {
      success: success === true,
      plan_name: planName,
    });
  }, [success, planName]);

  const handleGoHome = () => {
    navigate(Paths.HOME);
  };

  return (
    <div className={styles.container}>
      <div className={styles.resultContent}>
        {success ? (
          <>
            <CheckCircleOutlined className={styles.successIcon} />
            <Title level={3}>Subscription Activated Successfully!</Title>
            {planName && (
              <Text className={styles.planName}>
                Your {planName} plan is now active.
              </Text>
            )}
            <Text className={styles.message}>
              Thank you for subscribing. You can now access all features of your
              plan.
            </Text>
          </>
        ) : (
          <>
            <Title level={3}>Subscription Failed</Title>
            <Text className={styles.message}>
              There was an error processing your subscription. Please try again
              or contact support.
            </Text>
          </>
        )}

        <Button
          type="primary"
          size="large"
          onClick={handleGoHome}
          className={styles.homeButton}
        >
          Go to Home Page
        </Button>
      </div>
    </div>
  );
}

export default SubscriptionResult;


