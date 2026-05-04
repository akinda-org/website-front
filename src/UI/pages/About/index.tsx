import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AimOutlined,
  EyeOutlined,
  GlobalOutlined,
  LineChartOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  SearchOutlined,
  FundProjectionScreenOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Paths } from "../../../router/paths";
import { ABOUT_STAT_VALUES } from "./aboutDemoData";
import styles from "./index.module.css";

const STAT_LABEL_KEYS = [
  "statUsers",
  "statMarkets",
  "statRules",
  "statUptime",
] as const;

const VALUE_ICONS = [
  SafetyCertificateOutlined,
  TeamOutlined,
  GlobalOutlined,
  LineChartOutlined,
];

const VALUE_KEYS = [
  "valueTransparency",
  "valueEducation",
  "valueIntegrity",
  "valueCommunity",
] as const;

const OFFERING_ICONS = [
  SearchOutlined,
  FundProjectionScreenOutlined,
  WalletOutlined,
];
const OFFERING_KEYS = [
  "offeringScreen",
  "offeringAnalysis",
  "offeringPortfolio",
] as const;

const MILESTONE_KEYS = ["m1", "m2", "m3", "m4", "m5"] as const;
const MILESTONE_PERIOD_KEYS = [
  "milestonePeriod1",
  "milestonePeriod2",
  "milestonePeriod3",
  "milestonePeriod4",
  "milestonePeriod5",
] as const;

export default function About() {
  const { t } = useTranslation();

  return (
    <article className={styles.shell}>
      <header className={styles.titleBlock}>
        <PageTitle withoutMb>{t("pages.about.title")}</PageTitle>
      </header>

      <section className={styles.hero} aria-labelledby="about-hero-heading">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>{t("pages.about.eyebrow")}</p>
            <h2 id="about-hero-heading" className={styles.heroDisplay}>
              {t("pages.about.heroTitle")}
            </h2>
            <p className={styles.heroLead}>{t("pages.about.heroLead")}</p>
          </div>
          <div className={styles.heroArt} aria-hidden>
            <div className={styles.heroBlob}>
              <img
                className={styles.heroLogo}
                src="/Logo.svg"
                alt=""
                width={56}
                height={56}
              />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.statsBand} aria-labelledby="about-stats-heading">
        <div className={styles.statsIntro}>
          <span className={styles.kicker}>{t("pages.about.statsKicker")}</span>
          <h2 id="about-stats-heading" className={styles.sectionHeading}>
            {t("pages.about.statsHeading")}
          </h2>
        </div>
        <ul className={styles.statsRow}>
          {STAT_LABEL_KEYS.map((key, i) => (
            <li key={key} className={styles.statCell}>
              <span className={styles.statFigure}>{ABOUT_STAT_VALUES[i]}</span>
              <span className={styles.statCaption}>{t(`pages.about.${key}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        className={styles.block}
        aria-labelledby="about-mission-heading"
      >
        <div className={styles.pillarGrid}>
          <article className={styles.pillar}>
            <div className={styles.pillarMeta}>
              <span className={styles.pillarIndex}>01</span>
              <span className={styles.pillarIcon} aria-hidden>
                <AimOutlined />
              </span>
            </div>
            <h3 id="about-mission-heading" className={styles.pillarTitle}>
              {t("pages.about.missionHeading")}
            </h3>
            <p className={styles.pillarBody}>{t("pages.about.missionText")}</p>
          </article>
          <article className={styles.pillar}>
            <div className={styles.pillarMeta}>
              <span className={styles.pillarIndex}>02</span>
              <span className={styles.pillarIcon} aria-hidden>
                <EyeOutlined />
              </span>
            </div>
            <h3 className={styles.pillarTitle}>{t("pages.about.visionHeading")}</h3>
            <p className={styles.pillarBody}>{t("pages.about.visionText")}</p>
          </article>
        </div>
      </section>

      <section className={styles.block} aria-labelledby="about-values-heading">
        <div className={styles.sectionIntro}>
          <span className={styles.kicker}>{t("pages.about.valuesKicker")}</span>
          <h2 id="about-values-heading" className={styles.sectionHeading}>
            {t("pages.about.valuesHeading")}
          </h2>
        </div>
        <ul className={styles.valuesList}>
          {VALUE_KEYS.map((key, i) => {
            const Icon = VALUE_ICONS[i];
            return (
              <li key={key} className={styles.valueItem}>
                <span className={styles.valueGlyph} aria-hidden>
                  <Icon />
                </span>
                <div>
                  <h3 className={styles.valueTitle}>
                    {t(`pages.about.${key}Title`)}
                  </h3>
                  <p className={styles.valueBody}>
                    {t(`pages.about.${key}Text`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.block} aria-labelledby="about-offerings-heading">
        <div className={styles.sectionIntro}>
          <span className={styles.kicker}>{t("pages.about.offeringsKicker")}</span>
          <h2 id="about-offerings-heading" className={styles.sectionHeading}>
            {t("pages.about.offeringsHeading")}
          </h2>
        </div>
        <ol className={styles.offerList}>
          {OFFERING_KEYS.map((key, i) => {
            const Icon = OFFERING_ICONS[i];
            return (
              <li key={key} className={styles.offerItem}>
                <span className={styles.offerBadge} aria-hidden>
                  <Icon />
                </span>
                <div>
                  <h3 className={styles.offerTitle}>
                    {t(`pages.about.${key}Title`)}
                  </h3>
                  <p className={styles.offerBody}>
                    {t(`pages.about.${key}Text`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.block} aria-labelledby="about-milestones-heading">
        <div className={styles.sectionIntro}>
          <span className={styles.kicker}>{t("pages.about.milestonesKicker")}</span>
          <h2 id="about-milestones-heading" className={styles.sectionHeading}>
            {t("pages.about.milestonesHeading")}
          </h2>
        </div>
        <div className={styles.timeline}>
          {MILESTONE_KEYS.map((key, i) => (
            <div key={key} className={styles.timelineRow}>
              <span className={styles.timelineYear}>
                {t(`pages.about.${MILESTONE_PERIOD_KEYS[i]}`)}
              </span>
              <p className={styles.timelineCopy}>{t(`pages.about.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.cta} aria-labelledby="about-cta-heading">
        <div className={styles.ctaInner}>
          <h2 id="about-cta-heading" className={styles.ctaTitle}>
            {t("pages.about.ctaHeading")}
          </h2>
          <p className={styles.ctaText}>{t("pages.about.ctaText")}</p>
          <Link className={styles.ctaLink} to={Paths.SCREENING}>
            {t("pages.about.ctaButton")}
            <RightOutlined className={styles.ctaIcon} aria-hidden />
          </Link>
        </div>
      </section>
    </article>
  );
}
