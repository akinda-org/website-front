import { QuestionCircleOutlined } from "@ant-design/icons";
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

interface StarIconProps {
  filled: boolean;
  className?: string;
}

const StarIcon: React.FC<StarIconProps> = ({ filled, className }) => {
  return (
    <svg
      className={`${styles.star} ${className || ""}`}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 15.27L16.18 19L14.54 11.97L20 7.24L12.81 6.63L10 0L7.19 6.63L0 7.24L5.46 11.97L3.82 19L10 15.27Z"
        fill={filled ? "#fbbf24" : "#f5f5f5"}
      />
    </svg>
  );
};

export const BusinessPredictability: React.FC<BusinessPredictabilityProps> = ({
  stockPrice = 0,
  fairValue = 0,
  marginOfSafety = 0,
  priceTarget = 0,
  priceTargetChange,
  // status = "undervalued",
  rating = 4,
  description = `Amazon.com Inc's share price is $205.71. Its GF Value is $171.1. Based on the relationship between the current stock price and the GF Value, GuruFocus believes Amazon.com Inc stock is Modestly Overvalued.
The GF Value represents the current intrinsic value of a stock derived from our proprietary algorithm. It is based primarily on the historical multiples of where the stocks have been traded and the future growth of the business, adjusted for the past returns and growth. The GF Value has been verified by backtesting and daily updated model portfolios.`,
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
    return `$${price.toFixed(2)}`;
  };

  const formatPercentage = (value: number): string => {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(2)}%`;
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <StarIcon key={i} filled={i < rating} className={styles.star} />
      );
    }
    return stars;
  };

  const parseDescription = (text: string) => {
    // Find all price values and status text
    const pricePattern = /\$[\d,]+\.\d+/g;
    const statusPattern =
      /(Modestly |Significantly )?(Overvalued|Undervalued|Fairly Valued)/g;

    const parts: React.ReactNode[] = [];
    let match;

    // Find all matches and their positions
    const matches: Array<{
      index: number;
      length: number;
      type: "price" | "status";
      text: string;
    }> = [];

    // Find price matches
    while ((match = pricePattern.exec(text)) !== null) {
      matches.push({
        index: match.index,
        length: match[0].length,
        type: "price",
        text: match[0],
      });
    }

    // Find status matches
    pricePattern.lastIndex = 0; // Reset regex
    while ((match = statusPattern.exec(text)) !== null) {
      matches.push({
        index: match.index,
        length: match[0].length,
        type: "status",
        text: match[0],
      });
    }

    // Sort matches by index
    matches.sort((a, b) => a.index - b.index);

    // Build parts
    let currentIndex = 0;
    matches.forEach((match) => {
      // Add text before match
      if (match.index > currentIndex) {
        parts.push(text.substring(currentIndex, match.index));
      }
      // Add matched text with appropriate styling
      if (match.type === "price") {
        parts.push(
          <span key={`price-${match.index}`} className={styles.highlight}>
            {match.text}
          </span>
        );
      } else if (match.type === "status") {
        parts.push(
          <span key={`status-${match.index}`} className={styles.error}>
            {match.text}
          </span>
        );
      }
      currentIndex = match.index + match.length;
    });

    // Add remaining text
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  console.log(getMeaningMarginSafety(20), 20);

  return (
    <div className={styles.container}>
      <div className={styles.about}>
        <div className={styles.tableCell}>
          <div className={styles.labelContainer}>
            <span className={styles.label}>Business predictability</span>
            <QuestionCircleOutlined className={styles.helpIcon} />
          </div>
          <div className={styles.starsContainer}>{renderStars()}</div>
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
                  className={`${styles.tableRowValue} ${styles.tableRowValueError}`}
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

      <div className={styles.divider} />
      <div className={styles.description}>
        <p className={styles.descriptionText}>
          {parseDescription(description).map((part, index) => (
            <React.Fragment key={index}>{part}</React.Fragment>
          ))}
        </p>
      </div>
    </div>
  );
};
