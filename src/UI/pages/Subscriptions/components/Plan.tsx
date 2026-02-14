import styles from "./Plan.module.css";
import { CheckCircleIcon } from "../../../../assets/icons";

interface PlanProps {
    name: string;
    price: number;
    period: "monthly" | "yearly";
    link?: string;
    buttonText?: string;
    isCurrentPlan?: boolean;
    onButtonClick?: () => void;
}

export const Plan = ({ name, price, period, link, buttonText = "Get started", isCurrentPlan = false, onButtonClick }: PlanProps) => {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price)
    }

    // Determine button class based on text
    const getButtonClassName = () => {
        if (buttonText === "Current Plan") {
            return `${styles.getStartedButton} ${styles.currentPlan}`
        } else if (buttonText === "Downgrade") {
            return `${styles.getStartedButton} ${styles.downgrade}`
        } else if (buttonText === "Upgrade") {
            return `${styles.getStartedButton} ${styles.upgrade}`
        }
        return styles.getStartedButton
    }

    return (
        <div>
            <div className={styles.title}>{name}</div>
            <div className={styles.price}>{formatPrice(price)}</div>
            <div className={styles.period}>{period === "monthly" ? "per month" : "per year"}</div>
            {link && !isCurrentPlan ? (
                <a
                    href={link}
                    rel="noopener noreferrer"
                    className={getButtonClassName()}
                >
                    {buttonText === "Current Plan" && <CheckCircleIcon style={{ marginRight: "8px" }} />}
                    {buttonText}
                </a>
            ) : (
                <button 
                    className={getButtonClassName()}
                    onClick={onButtonClick}
                >
                    {buttonText === "Current Plan" && <CheckCircleIcon style={{ marginRight: "8px" }} />}
                    {buttonText}
                </button>
            )}
        </div>
    )
}

export default Plan