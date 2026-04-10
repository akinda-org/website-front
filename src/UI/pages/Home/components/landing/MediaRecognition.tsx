import React from "react";
import { HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

const { media } = HomeStaticAssets;

export const MediaRecognition: React.FC = () => {
  return (
    <section className={styles.mediaSection} aria-labelledby="media-heading">
      <div className={styles.mediaInner}>
        <div className={styles.mediaHeader}>
          <span className={styles.mediaBadge}>Featured In</span>
          <h2 id="media-heading" className={styles.mediaHeading}>
            Recognized by leading financial media.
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
                alt="Yahoo Finance"
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotGlobe}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.globeMail}
                alt="The Globe and Mail"
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotDigital}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.digitalJournal}
                alt="Digital Journal"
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
                alt="Business Wire"
                loading="lazy"
              />
            </div>
            <div
              className={`${styles.mediaSlot} ${styles.mediaSlotBarchart}`}
            >
              <img
                className={styles.mediaLogoImg}
                src={media.barchart}
                alt="Barchart"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
