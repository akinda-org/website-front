import { useTranslation } from "react-i18next";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import styles from "../StaticPages/staticPage.module.css";

export default function AboutFounder() {
  const { t } = useTranslation();
  const p = "pages.staticPages.aboutFounder.";

  return (
    <article className={styles.shell}>
      <header className={styles.hero}>
        <PageTitle withoutMb>{t(`${p}pageTitle`)}</PageTitle>
        <p className={styles.heroEyebrow} style={{ marginTop: 16 }}>
          {t(`${p}eyebrow`)}
        </p>
        <h2 className={styles.heroTitle}>{t(`${p}name`)}</h2>
        <p className={styles.heroLead}>{t(`${p}heroLead`)}</p>
      </header>

      <div className={styles.founderGrid}>
        <div>
          <p className={styles.meta}>{t(`${p}meta`)}</p>
          <div className={styles.block}>
            <h3 className={styles.h2}>{t(`${p}backgroundH2`)}</h3>
            <p className={styles.p}>{t(`${p}backgroundP1`)}</p>
            <p className={styles.p}>
              {t(`${p}backgroundP2`, { brand: t(`${p}brandName`) })}
            </p>
          </div>
          <div className={styles.block}>
            <h3 className={styles.h2}>{t(`${p}educationH2`)}</h3>
            <p className={styles.p}>{t(`${p}educationP1`)}</p>
            <p className={styles.p}>{t(`${p}educationP2`)}</p>
          </div>
          <div className={styles.block}>
            <h3 className={styles.h2}>{t(`${p}akindaH2`)}</h3>
            <p className={styles.p}>
              {t(`${p}akindaP1`, { company: t(`${p}companyLegalName`) })}
            </p>
          </div>
          <div className={styles.ctaBand}>
            <p>
              <a
                className={styles.link}
                href="https://www.linkedin.com/in/nurmukhammad-ismoilov"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(`${p}linkedIn`)}
              </a>{" "}
              ·{" "}
              <a
                className={styles.link}
                href="https://www.instagram.com/nur.ismoilov/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(`${p}instagram`)}
              </a>
            </p>
          </div>
        </div>
        <aside
          className={styles.founderPhotos}
          aria-label={t(`${p}photosAriaLabel`)}
        >
          <figure style={{ margin: 0 }}>
            <img
              className={styles.founderPhoto}
              src="/founder/portrait.svg"
              alt={t(`${p}portraitAlt`)}
              width={400}
              height={500}
            />
            <p className={styles.founderPhotoCaption}>
              {t(`${p}photoCaption`)}
            </p>
          </figure>
          <img
            className={styles.founderPhoto}
            src="/founder/portrait-square.svg"
            alt=""
            width={280}
            height={280}
            aria-hidden
          />
        </aside>
      </div>
    </article>
  );
}
