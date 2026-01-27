import styles from "./Plan.module.css";

interface PlanProps {
    name: string;
    price: number;
    period: "monthly" | "yearly";
    link?: string;
}

export const Plan = ({ name, price, period, link }: PlanProps) => {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price)
    }

    return (
        <div>
            <div className={styles.title}>{name}</div>
            <div className={styles.price}>{formatPrice(price)}</div>
            <div className={styles.period}>{period === "monthly" ? "per month" : "per year"}</div>
            {link ? (
                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.getStartedButton}
                >
                    Get started
                </a>
            ) : (
                <button className={styles.getStartedButton} disabled>
                    Get started
                </button>
            )}
        </div>
    )
}

export default Plan