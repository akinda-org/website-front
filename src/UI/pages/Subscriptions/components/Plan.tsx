import styles from "./Plan.module.css";
import { CheckCircleIcon } from "../../../../assets/icons";
import { ArrowRightOutlined } from "@ant-design/icons";

export type PlanButtonVariant = "current" | "upgrade" | "downgrade" | "start";

interface PlanProps {
  name: string;
  price: number;
  periodLabel: string;
  buttonText: string;
  buttonVariant: PlanButtonVariant;
  isCurrentPlan?: boolean;
  hideButton?: boolean;
  onButtonClick?: () => void;
}

export const Plan = ({
  name,
  price,
  periodLabel,
  buttonText,
  buttonVariant,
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

  const getButtonClassName = () => {
    if (buttonVariant === "current") {
      return `${styles.getStartedButton} ${styles.currentPlan}`;
    }
    if (buttonVariant === "downgrade") {
      return `${styles.getStartedButton} ${styles.downgrade}`;
    }
    if (buttonVariant === "upgrade") {
      return `${styles.getStartedButton} ${styles.upgrade}`;
    }
    return styles.getStartedButton;
  };

  return (
    <div className={styles.root}>
      <div className={styles.title}>{name}</div>
      <div className={styles.price}>{formatPrice(price)}</div>
      <div className={styles.period}>{periodLabel}</div>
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
