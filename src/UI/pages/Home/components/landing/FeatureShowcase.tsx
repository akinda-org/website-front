import {
  ArrowRightOutlined,
  ExperimentOutlined,
  PieChartOutlined,
  MobileOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Paths } from "../../../../../router/paths";
import { HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

export const FeatureShowcase: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.innerWide}>
      <div className={styles.featuresStack}>
        <div className={styles.featureRow}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <PieChartOutlined />
            </div>
            <h2 className={styles.featureHeading}>
              {t("home.features.halalAnalysis.title")}
            </h2>
            <p className={styles.featureBody}>
              {t("home.features.halalAnalysis.body")}
            </p>
            <Link
              className={styles.featureLearnMore}
              to={Paths.STOCK_ANALYSES}
            >
              {t("home.features.learnMore")}
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.featureVisualWrap}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.halalStocksAnalysis}
              alt={t("home.features.halalAnalysis.imageAlt")}
              loading="lazy"
            />
          </div>
        </div>

        <div className={`${styles.featureRow} ${styles.featureRowReverse}`}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <MobileOutlined />
            </div>
            <h2 className={styles.featureHeading}>
              {t("home.features.topHalal.title")}
            </h2>
            <p className={styles.featureBody}>
              {t("home.features.topHalal.body")}
            </p>
            <Link
              className={styles.featureLearnMore}
              to={Paths.TOP_HALAL_STOCKS}
            >
              {t("home.features.learnMore")}
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.featureVisualWrap}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.topHalal}
              alt={t("home.features.topHalal.imageAlt")}
              loading="lazy"
            />
          </div>
        </div>

        <div className={styles.featureRow}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <WalletOutlined />
            </div>
            <h2 className={styles.featureHeading}>
              {t("home.features.myPortfolio.title")}
            </h2>
            <p className={styles.featureBody}>
              {t("home.features.myPortfolio.body")}
            </p>
            <Link className={styles.featureLearnMore} to={Paths.MY_PORTFOLIO}>
              {t("home.features.learnMore")}
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.featureVisualWrap}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.myPortfolio}
              alt={t("home.features.myPortfolio.imageAlt")}
              loading="lazy"
            />
          </div>
        </div>

        <div className={`${styles.featureRow} ${styles.featureRowReverse}`}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <ExperimentOutlined />
            </div>
            <h2 className={styles.featureHeading}>
              {t("home.features.akindaAi.title")}
            </h2>
            <p className={styles.featureBody}>
              {t("home.features.akindaAi.body")}
            </p>
            <Link className={styles.featureLearnMore} to={Paths.AKINDA_AI}>
              {t("home.features.learnMore")}
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.featureVisualWrap}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.akindaAi}
              alt={t("home.features.akindaAi.imageAlt")}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
