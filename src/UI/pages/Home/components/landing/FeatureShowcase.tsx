import {
  ArrowRightOutlined,
  ExperimentOutlined,
  PieChartOutlined,
  MobileOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import React from "react";
import { Link } from "react-router-dom";
import { Paths } from "../../../../../router/paths";
import { HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

export const FeatureShowcase: React.FC = () => {
  return (
    <div className={styles.innerWide}>
      <div className={styles.featuresStack}>
        <div className={styles.featureRow}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <PieChartOutlined />
            </div>
            <h2 className={styles.featureHeading}>Halal Stocks Analysis</h2>
            <p className={styles.featureBody}>
              Analyze halal stocks with transparent Islamic screening criteria.
              Review business activity, financial ratios, and compliance status
              in one place to make informed Shariah-compliant investment
              decisions.
            </p>
            <Link
              className={styles.featureLearnMore}
              to={Paths.STOCK_ANALYSES}
            >
              Learn More
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.halalAnalysisVisual}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.halalStocksAnalysis}
              alt="Halal stocks analysis preview"
              loading="lazy"
            />
          </div>
        </div>

        <div className={styles.featureRow}>
          <div className={styles.topHalalVisual}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.topHalal}
              alt="Top halal stocks preview"
              loading="lazy"
            />
          </div>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <MobileOutlined />
            </div>
            <h2 className={styles.featureHeading}>Top Halal Stocks</h2>
            <p className={styles.featureBody}>
              Discover top halal stocks with quick access to Shariah-compliant
              stock screening, market insights, and simplified analysis. Find
              new investment opportunities based on transparent Islamic
              financial criteria.
            </p>
            <Link
              className={styles.featureLearnMore}
              to={Paths.TOP_HALAL_STOCKS}
            >
              Learn More
              <ArrowRightOutlined />
            </Link>
          </div>
        </div>

        <div className={styles.featureRow}>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <WalletOutlined />
            </div>
            <h2 className={styles.featureHeading}>MyPortfolio</h2>
            <p className={styles.featureBody}>
              Track your halal investment portfolio in one dashboard. Monitor
              holdings, follow compliance updates, and manage your stocks with
              clear portfolio insights designed for long-term halal investing.
            </p>
            <Link className={styles.featureLearnMore} to={Paths.MY_PORTFOLIO}>
              Learn More
              <ArrowRightOutlined />
            </Link>
          </div>
          <div className={styles.portfolioVisual}>
            <div
              role="img"
              aria-label="My Portfolio 2025 dashboard preview"
            >
              <img
                className={styles.featureVisualImage}
                src={HomeStaticAssets.featureShowcase.myPortfolio}
                alt=""
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className={styles.featureRow}>
          <div className={styles.aiVisual}>
            <img
              className={styles.featureVisualImage}
              src={HomeStaticAssets.featureShowcase.akindaAi}
              alt="Akinda AI preview"
              loading="lazy"
            />
          </div>
          <div className={styles.featureText}>
            <div className={styles.featureIconWrap}>
              <ExperimentOutlined />
            </div>
            <h2 className={styles.featureHeading}>Akinda AI</h2>
            <p className={styles.featureBody}>
              Upload any stock chart and get instant AI-powered analysis with
              technical indicators, trend detection, and actionable insights in
              seconds.
            </p>
            <Link className={styles.featureLearnMore} to={Paths.AKINDA_AI}>
              Learn More
              <ArrowRightOutlined />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
