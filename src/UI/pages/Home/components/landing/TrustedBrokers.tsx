import React from "react";
import { FigmaHomeAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

const BROKERS: { src: string; tall?: boolean }[] = [
  { src: FigmaHomeAssets.brokers.img2 },
  { src: FigmaHomeAssets.brokers.img6 },
  { src: FigmaHomeAssets.brokers.img31 },
  { src: FigmaHomeAssets.brokers.img32 },
  { src: FigmaHomeAssets.brokers.img4 },
  { src: FigmaHomeAssets.brokers.img33 },
  { src: FigmaHomeAssets.brokers.img36, tall: true },
  { src: FigmaHomeAssets.brokers.img35 },
  { src: FigmaHomeAssets.brokers.img34 },
];

function BrokerLogo({ src, tall }: { src: string; tall?: boolean }) {
  return (
    <span className={styles.brokerLogoWrap}>
      <img
        src={src}
        alt=""
        className={`${styles.brokerLogo} ${tall ? styles.brokerLogoTall : ""}`}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

export const TrustedBrokers: React.FC = () => {
  return (
    <section className={styles.brokersSection} aria-labelledby="brokers-heading">
      <div className={styles.inner}>
        <p id="brokers-heading" className={styles.brokersLabel}>
          Trusted Brokers
        </p>
        <div
          className={styles.brokersMarqueeViewport}
          role="presentation"
        >
          <div className={styles.brokersMarqueeTrack}>
            <div className={styles.brokersMarqueeGroup}>
              {BROKERS.map(({ src, tall }, i) => (
                <BrokerLogo key={`a-${i}-${src}`} src={src} tall={tall} />
              ))}
            </div>
            <div className={styles.brokersMarqueeGroup} aria-hidden>
              {BROKERS.map(({ src, tall }, i) => (
                <BrokerLogo key={`b-${i}-${src}`} src={src} tall={tall} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
