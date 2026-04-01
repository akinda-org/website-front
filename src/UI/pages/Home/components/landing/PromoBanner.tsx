import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Paths } from "../../../../../router/paths";
import { FigmaHomeAssets, HomeStaticAssets } from "../../figmaAssets";
import styles from "./Landing.module.css";

const APP_STORE_URL =
  "https://apps.apple.com/us/app/akinda/id6759177972";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=io.invest.akinda_invest_mobile";

const SLIDE_COUNT = 2;
const AUTO_PLAY_MS = 5000;

const assets = FigmaHomeAssets.promoCarousel;

export const PromoBanner: React.FC = () => {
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
    <div className={styles.innerWide}>
      <div
        className={styles.promoCarouselWrap}
        role="region"
        aria-roledescription="carousel"
        aria-label="Promotional banners"
      >
        <div className={styles.promoCarouselViewport}>
          <div className={styles.promoSlidesStack}>
            <div
              className={`${styles.promoSlideLayer} ${activeIndex === 0 ? styles.promoSlideLayerActive : ""}`}
              aria-hidden={activeIndex !== 0}
            >
              <div className={styles.promoSlide1}>
                <div className={styles.promoSlide1Inner}>
                  <div className={styles.promoSlide1LeftCol}>
                    <p className={styles.promoHeadlineSlide1}>
                      Use the app for halal stock screening anytime
                    </p>
                    <div className={styles.badgeRow}>
                      <a
                        href={APP_STORE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.promoStoreBadgeLink}
                        aria-label="Download on the App Store"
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
                        aria-label="Get it on Google Play"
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
                  <div className={styles.promoSlide1RightCol} aria-hidden>
                    <img
                      className={styles.promoPhonesComposite}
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
              <div className={styles.promoSlide2}>
                <div
                  className={styles.promoSlide2Bg}
                  style={{
                    backgroundImage: `url(${assets.slide2.background})`,
                  }}
                />
                <div className={styles.promoSlide2Inner}>
                  <div className={styles.promoSlide2Copy}>
                    <p className={styles.promoHeadlineSlide2}>
                      Instantly check the halal status of 10 000+ Stocks
                    </p>
                    <Link
                      to={Paths.TOP_HALAL_STOCKS}
                      className={styles.promoSlide2Cta}
                      tabIndex={activeIndex === 1 ? undefined : -1}
                    >
                      Check Halal Stocks
                    </Link>
                  </div>
                  <div className={styles.promoSlide2Art}>
                    <img
                      src={assets.slide2.stockListArt}
                      alt=""
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul className={styles.promoDots} aria-label="Banner slides">
          {Array.from({ length: SLIDE_COUNT }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                className={`${styles.promoDot} ${i === activeIndex ? styles.promoDotActive : ""}`}
                aria-label={`Go to slide ${i + 1}`}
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
