import React from "react";
import { useTranslation } from "react-i18next";
import { HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

function BrokerLogo({ src }: { src: string }) {
  return (
    <span className={styles.brokerLogoWrap}>
      <img
        src={src}
        alt=""
        className={styles.brokerLogo}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

export const TrustedBrokers: React.FC = () => {
  const { t } = useTranslation();
  const logos = HomeStaticAssets.brokers;

  return (
    <section
      className={`${styles.brokersSection} landingTrustedBand`}
      aria-labelledby="brokers-heading"
    >
      <div className={styles.inner}>
        <p id="brokers-heading" className={styles.brokersLabel}>
          {t("home.brokers.label")}
        </p>
        <div className={styles.brokersMarqueeViewport} role="presentation">
          <div className={styles.brokersMarqueeTrack}>
            <div className={styles.brokersMarqueeGroup}>
              {logos.map((src, i) => (
                <BrokerLogo key={`a-${i}`} src={src} />
              ))}
            </div>
            <div className={styles.brokersMarqueeGroup} aria-hidden>
              {logos.map((src, i) => (
                <BrokerLogo key={`b-${i}`} src={src} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
