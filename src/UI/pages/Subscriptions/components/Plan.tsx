import styles from "./Plan.module.css";
import { CheckCircleIcon } from "../../../../assets/icons";
import { ArrowRightOutlined } from "@ant-design/icons";

interface PlanProps {
  name: string;
  price: number;
  period: "monthly" | "yearly";
  buttonText?: string;
  isCurrentPlan?: boolean;
  hideButton?: boolean;
  onButtonClick?: () => void;
}

export const Plan = ({
  name,
  price,
  period,
  buttonText = "Get started",
  isCurrentPlan = false,
  hideButton = false,
  onButtonClick,
}: PlanProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 3,
    }).format(price);
  };

  // Determine button class based on text
  const getButtonClassName = () => {
    if (buttonText === "Current Plan") {
      return `${styles.getStartedButton} ${styles.currentPlan}`;
    } else if (buttonText === "Downgrade") {
      return `${styles.getStartedButton} ${styles.downgrade}`;
    } else if (buttonText === "Upgrade") {
      return `${styles.getStartedButton} ${styles.upgrade}`;
    }
    return styles.getStartedButton;
  };

  return (
    <div className={styles.root}>
      <div className={styles.title}>{name}</div>
      <div className={styles.price}>{formatPrice(price)}</div>
      <div className={styles.period}>
        {period === "monthly" ? "per month" : "per year"}
      </div>
      {!hideButton && (
        <button
          className={getButtonClassName()}
          onClick={onButtonClick}
          disabled={isCurrentPlan}
        >
          {isCurrentPlan ? (
            <CheckCircleIcon style={{ marginRight: "8px" }} />
          ) : (
            <ArrowRightOutlined
              className={styles.ArrowRightOutlined}
              style={{ color: " #D6BBFB" }}
            />
          )}
          <span className={styles.buttonText}>{buttonText}</span>
        </button>
      )}
    </div>
  );
};

export default Plan;
