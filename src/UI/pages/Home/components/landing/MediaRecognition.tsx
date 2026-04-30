import React from "react";
import { useTranslation } from "react-i18next";
import { HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

const { media } = HomeStaticAssets;

export const MediaRecognition: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section
      className={`${styles.mediaSection} landingFeaturedBand`}
      aria-labelledby="media-heading"
    >
      <div className={styles.mediaInner}>
        <div className={styles.mediaHeader}>
          <span className={styles.mediaBadge}>{t("home.media.badge")}</span>
          <h2 id="media-heading" className={styles.mediaHeading}>
            {t("home.media.heading")}
          </h2>
        </div>
        <div className={styles.mediaLogos}>
          <div className={styles.mediaRowTop}>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotYahoo}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.yahooFinance}
                alt={t("home.media.yahoo")}
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotGlobe}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.globeMail}
                alt={t("home.media.globe")}
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotDigital}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.digitalJournal}
                alt={t("home.media.digitalJournal")}
                loading="lazy"
              />
            </div>
          </div>
          <div className={styles.mediaRowBottom}>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotBusinesswire}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.businesswire}
                alt={t("home.media.businessWire")}
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotBarchart}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.barchart}
                alt={t("home.media.barchart")}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
