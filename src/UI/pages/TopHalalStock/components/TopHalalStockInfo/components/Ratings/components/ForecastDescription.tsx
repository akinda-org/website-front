import { useParams } from "react-router-dom";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import { useAnalystDescription } from "../../../../../../../../api/services/financial-integration.hooks";
import styles from "./AmazonStockForecast.module.css";

interface ForecastDescriptionProps {
  tabAccessToken?: string;
}

const getMeaningMarginSafety = (percentage: number) => {
  if (percentage >= 30) return "strong_undervalued"; // ≥ +30%
  if (percentage >= 10 && percentage < 30) return "undervalued"; // +10% — +30%
  if (percentage >= -10 && percentage < 10) return "fair_value"; // -10% — +10%
  if (percentage >= -25 && percentage < -10) return "overvalued"; // -25% — -10%
  if (percentage < -25) return "strong_overvalued"; // < -25%
  return "fair_value"; // безопасный дефолт
};

const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

const formatPercentage = (value: number): string => {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
};

export const ForecastDescription = ({
  tabAccessToken,
}: ForecastDescriptionProps) => {
  const { t } = useTranslation();
  const { symbol = "AMZN" } = useParams<{ symbol: string }>();

  const { data, isLoading, error } = useAnalystDescription(
    { symbol: symbol.toUpperCase(), tabAccessToken },
    { refetchOnWindowFocus: false }
  );

  const analystData = data?.data;
  const currentPrice = analystData?.currentPrice || 0;
  const targetConsensus = analystData?.targetConsensus || 0;
  const percentage = analystData?.percentage || 0;
  const description = analystData?.description || "";

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.stateMessage}>
          {t("pages.topHalal.info.forecastDescription.failedLoad", {
            message: error.message,
          })}
        </div>
      </div>
    );
  }

  if (!analystData) {
    return (
      <div className={styles.container}>
        <div className={styles.stateMessage}>
          {t("pages.topHalal.info.forecastDescription.noData")}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.descContainer}>
      <div className={styles.about}>
        <div className={styles.tableCell}>
          <div className={styles.labelContainer}>
            <span className={styles.label}>
              {t("pages.topHalal.info.forecastDescription.stockPriceForecast")}
            </span>
          </div>
        </div>

        {description && (
          <div>
            <div className={styles.divider} />
            <div className={styles.description}>
              <p className={styles.descriptionText}>{description}</p>
            </div>
          </div>
        )}

        <div className={styles.progressBadge}>
          <div className={styles.priceTargetContainer}>
            <span className={styles.priceTargetLabel}>
              {t("pages.topHalal.info.forecastDescription.priceTarget")}
            </span>
            <span
              className={`${styles.priceTargetValue} ${
                targetConsensus > currentPrice
                  ? styles.priceTargetValueGreen
                  : targetConsensus < currentPrice
                  ? styles.priceTargetValueRed
                  : styles.priceTargetValueGreen
              }`}
            >
              {formatPrice(targetConsensus)} ({formatPercentage(percentage)})
            </span>
          </div>
        </div>
        <div className={styles.progressbarBlock}>
          <div className={styles.overvalued}></div>
          <div className={styles.progressbar}>
            <img className={styles.ring} src={"/Ring.svg"} alt="ring" />
            {percentage !== 0 && (
              <img
                className={`${styles.arrow} ${
                  styles[getMeaningMarginSafety(percentage)]
                }`}
                src="/arrow.svg"
                alt="arrow"
              />
            )}
            <div className={styles.progressbarPrice}>
              <div className={styles.label}>
                {t("pages.topHalal.info.forecastDescription.stockPrice")}
              </div>
              <div className={styles.price}>{formatPrice(currentPrice)}</div>
            </div>
          </div>
          <div className={styles.undervalued}></div>
        </div>
      </div>
    </div>
  );
};
