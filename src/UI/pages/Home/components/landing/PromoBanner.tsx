import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Paths } from "../../../../../router/paths";
import {
  APP_STORE_URL,
  HomeStaticAssets,
  PLAY_STORE_URL,
} from "../../figmaAssets";
import styles from "./Landing.module.css";

const SLIDE_COUNT = 2;
const AUTO_PLAY_MS = 5000;

export const PromoBanner: React.FC = () => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    timerRef.current = setInterval(() => {
      setActiveIndex((i) => (i + 1) % SLIDE_COUNT);
    }, AUTO_PLAY_MS);
  }, [clearTimer]);

  useEffect(() => {
    startTimer();
    return () => clearTimer();
  }, [startTimer, clearTimer]);

  const handleDotClick = (index: number) => {
    setActiveIndex(index);
    startTimer();
  };

  return (
    <div className={`${styles.innerWide} ${styles.promoBannerRoot}`}>
      <div
        className={styles.promoCarouselWrap}
        role="region"
        aria-roledescription="carousel"
        aria-label={t("home.promo.regionLabel")}
      >
        <div className={styles.promoCarouselViewport}>
          <div className={styles.promoSlidesStack}>
            <div
              className={`${styles.promoSlideLayer} ${activeIndex === 0 ? styles.promoSlideLayerActive : ""}`}
              aria-hidden={activeIndex !== 0}
            >
              <div className={styles.promoSlide}>
                <img
                  className={styles.promoSlideBg}
                  src={HomeStaticAssets.promoSlide1Bg}
                  alt=""
                  decoding="async"
                />
                <div className={styles.promoSlideInner}>
                  <div className={styles.promoSlideCopy}>
                    <p className={styles.promoHeadline1}>
                      {t("home.promo.slide1Headline")}
                    </p>
                    <div className={styles.badgeRow}>
                      <a
                        href={APP_STORE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.promoStoreBadgeLink}
                        aria-label={t("home.promo.appStoreAria")}
                        tabIndex={activeIndex === 0 ? undefined : -1}
                      >
                        <img
                          src={HomeStaticAssets.appStoreBadge}
                          alt=""
                          height={44}
                          decoding="async"
                        />
                      </a>
                      <a
                        href={PLAY_STORE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.promoStoreBadgeLink}
                        aria-label={t("home.promo.playStoreAria")}
                        tabIndex={activeIndex === 0 ? undefined : -1}
                      >
                        <img
                          src={HomeStaticAssets.googlePlayBadge}
                          alt=""
                          height={44}
                          decoding="async"
                        />
                      </a>
                    </div>
                  </div>
                  <div className={styles.promoSlideArt} aria-hidden>
                    <img
                      className={styles.promoSlideArtImg}
                      src={HomeStaticAssets.promoSlide1Phones}
                      alt=""
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`${styles.promoSlideLayer} ${activeIndex === 1 ? styles.promoSlideLayerActive : ""}`}
              aria-hidden={activeIndex !== 1}
            >
              <div className={styles.promoSlide}>
                <img
                  className={styles.promoSlideBg}
                  src={HomeStaticAssets.promoSlide2Bg}
                  alt=""
                  decoding="async"
                />
                <div className={styles.promoSlideInner}>
                  <div className={styles.promoSlideCopy}>
                    <p className={styles.promoHeadline2}>
                      {t("home.promo.slide2Headline")}
                    </p>
                    <Link
                      to={Paths.TOP_HALAL_STOCKS}
                      className={styles.promoSlide2Cta}
                      tabIndex={activeIndex === 1 ? undefined : -1}
                    >
                      {t("home.promo.ctaCheckHalal")}
                    </Link>
                  </div>
                  <div className={styles.promoSlideArt} aria-hidden>
                    <img
                      className={`${styles.promoSlideArtImg} ${styles.promoSlide2ArtImg}`}
                      src={HomeStaticAssets.promoSlide2Stocklist}
                      alt=""
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul className={styles.promoDots} aria-label={t("home.promo.slidesAria")}>
          {Array.from({ length: SLIDE_COUNT }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                className={`${styles.promoDot} ${i === activeIndex ? styles.promoDotActive : ""}`}
                aria-label={t("home.promo.goToSlide", { n: i + 1 })}
                aria-current={i === activeIndex ? "true" : undefined}
                onClick={() => handleDotClick(i)}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
