import React from "react";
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
  const logos = HomeStaticAssets.brokers;

  return (
    <section className={styles.brokersSection} aria-labelledby="brokers-heading">
      <div className={styles.inner}>
        <p id="brokers-heading" className={styles.brokersLabel}>
          Trusted Brokers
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
