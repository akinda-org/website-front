import React from "react";
import styles from "./BusinessPredictability.module.css";

const getMeaningMarginSafety = (marginOfSafety: number) => {
  if (marginOfSafety >= 30) return "strong_undervalued"; // ≥ +30%
  if (marginOfSafety >= 10 && marginOfSafety < 30) return "undervalued"; // +10% — +30%
  if (marginOfSafety >= -10 && marginOfSafety < 10) return "fair_value"; // -10% — +10%
  if (marginOfSafety >= -25 && marginOfSafety < -10) return "overvalued"; // -25% — -10%
  if (marginOfSafety < -25) return "strong_overvalued"; // < -25%
  return "fair_value"; // безопасный дефолт
};

interface BusinessPredictabilityProps {
  stockPrice?: number;
  fairValue?: number;
  marginOfSafety: number;
  priceTarget?: number;
  priceTargetChange?: number;
  status?: "undervalued" | "overvalued";
  description?: string;
  rating?: number; // 1-5 stars
}

export const BusinessPredictability: React.FC<BusinessPredictabilityProps> = ({
  stockPrice = 0,
  fairValue = 0,
  marginOfSafety = 0,
  priceTarget = 0,
  priceTargetChange,
}) => {
  // Calculate percentage difference between priceTarget and stockPrice
  const calculatePriceTargetChange = (): number => {
    if (stockPrice === 0 || !priceTarget) return 0;
    return ((priceTarget - stockPrice) / stockPrice) * 100;
  };

  const priceTargetChangePercentage =
    priceTargetChange !== undefined
      ? priceTargetChange
      : calculatePriceTargetChange();

  const formatPrice = (price: number): string => {
    return `$${price?.toFixed(2)}`;
  };

  const formatPercentage = (value: number): string => {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value?.toFixed(2)}%`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.about}>
        <div className={styles.tableCell}>
          <div className={styles.labelContainer}>
            <span className={styles.label}>Business predictability</span>
          </div>
        </div>

        <div className={styles.table}>
          <div className={styles.tableContent}>
            <div className={styles.column}>
              <div className={styles.tableRow}>
                <span className={styles.tableRowLabel}>Stock Price</span>
              </div>
              <div className={styles.tableRow}>
                <span className={styles.tableRowLabel}>Fair Value</span>
              </div>
              <div className={styles.tableRow}>
                <span className={styles.tableRowLabel}>Margin of Safety</span>
              </div>
            </div>
            <div className={styles.column}>
              <div className={styles.tableRow}>
                <span className={styles.tableRowValue}>
                  {formatPrice(stockPrice)}
                </span>
              </div>
              <div className={styles.tableRow}>
                <span className={styles.tableRowValue}>
                  {formatPrice(fairValue)}
                </span>
              </div>
              <div className={styles.tableRow}>
                <span
                  className={`${styles.tableRowValue} ${
                    marginOfSafety < 0
                      ? styles.priceTargetValueRed
                      : styles.priceTargetValueGreen
                  }`}
                >
                  {formatPercentage(marginOfSafety)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.progressBadge}>
          <div className={styles.priceTargetContainer}>
            <span className={styles.priceTargetLabel}>Price Target:</span>
            <span
              className={`${styles.priceTargetValue} ${
                priceTarget > stockPrice
                  ? styles.priceTargetValueGreen
                  : priceTarget < stockPrice
                  ? styles.priceTargetValueRed
                  : styles.priceTargetValueGreen
              }`}
            >
              {formatPrice(priceTarget)} (
              {formatPercentage(priceTargetChangePercentage)})
            </span>
          </div>
        </div>
        <div className={styles.progressbarBlock}>
          <div className={styles.overvalued}>Overvalued</div>
          <div className={styles.progressbar}>
            <img className={styles.ring} src={"/Ring.svg"} />
            {!!marginOfSafety && (
              <img
                className={`${styles.arrow} ${
                  styles[getMeaningMarginSafety(marginOfSafety)]
                }`}
                src="/arrow.svg"
                alt="arrow"
              />
            )}
            <div className={styles.progressbarPrice}>
              <div className={styles.label}>Stock Price</div>
              <div className={styles.price}>{formatPrice(stockPrice)}</div>
            </div>
          </div>
          <div className={styles.undervalued}>Undervalued</div>
        </div>
      </div>

      {/* <div className={styles.divider} />
      <div className={styles.description}>
        <p className={styles.descriptionText}>
          {parseDescription(description).map((part, index) => (
            <React.Fragment key={index}>{part}</React.Fragment>
          ))}
        </p>
      </div> */}
    </div>
  );
};
