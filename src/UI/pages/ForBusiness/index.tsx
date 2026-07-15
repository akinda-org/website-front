import {
  ApiOutlined,
  BarChartOutlined,
  CloudServerOutlined,
  FileSearchOutlined,
  FundOutlined,
  LineChartOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { Collapse } from "antd";
import type { CollapseProps } from "antd";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePageSEO } from "../../../components/SEO";
import { trackForBusinessCtaClicked } from "../../../analytics/amplitudeTracking";
import { TrustedBrokers } from "../Home/components/landing/TrustedBrokers";
import styles from "./forBusiness.module.css";

const B2B_BASE = "https://b2b.akinda.io";

const FEATURE_KEYS = [
  "debt",
  "liquidity",
  "impure",
  "ratios",
  "ai",
  "full",
] as const;

const FEATURE_ICONS = {
  debt: FundOutlined,
  liquidity: BarChartOutlined,
  impure: FileSearchOutlined,
  ratios: LineChartOutlined,
  ai: ApiOutlined,
  full: SafetyCertificateOutlined,
} as const;

const WHY_KEYS = ["coverage", "methodology", "integration"] as const;

const WHY_IMAGES: Record<(typeof WHY_KEYS)[number], string> = {
  coverage: "/home/feature-top-halal.png",
  methodology: "/home/feature-halal-stocks-analysis.png",
  integration: "/home/feature-akinda-ai.png",
};

const FAQ_KEYS = ["q1", "q2", "q3", "q4", "q5"] as const;

export default function ForBusiness() {
  const { t } = useTranslation();
  const p = "pages.staticPages.forBusiness.";

  usePageSEO("forBusiness");

  const faqItems: CollapseProps["items"] = useMemo(
    () =>
      FAQ_KEYS.map((key) => ({
        key,
        label: (
          <span className={styles.faqQuestion}>{t(`${p}faq.${key}.q`)}</span>
        ),
        children: (
          <p className={styles.faqAnswer}>{t(`${p}faq.${key}.a`)}</p>
        ),
      })),
    [p, t],
  );

  return (
    <article className={styles.shell}>
      <header className={styles.hero}>
        <img
          src="/for-business/hero.png"
          alt={t(`${p}heroImageAlt`)}
          className={styles.heroImage}
        />
        <div className={styles.heroOverlay} aria-hidden />
        <div className={styles.heroContent}>
          <p className={styles.heroBadge}>{t(`${p}heroBadge`)}</p>
          <h1 className={styles.heroTitle}>{t(`${p}heroTitle`)}</h1>
          <p className={styles.heroLead}>{t(`${p}heroLead`)}</p>
          <div className={styles.heroActions}>
            <a
              href={`${B2B_BASE}/signup`}
              className={styles.heroBtnPrimary}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackForBusinessCtaClicked({
                  cta_id: "hero_signup",
                  cta_location: "hero",
                  cta_label: t(`${p}heroCtaPrimary`),
                  destination: `${B2B_BASE}/signup`,
                })
              }
            >
              {t(`${p}heroCtaPrimary`)}
            </a>
            <a
              href={`${B2B_BASE}/developer/docs`}
              className={styles.heroBtnSecondary}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackForBusinessCtaClicked({
                  cta_id: "hero_docs",
                  cta_location: "hero",
                  cta_label: t(`${p}heroCtaSecondary`),
                  destination: `${B2B_BASE}/developer/docs`,
                })
              }
            >
              {t(`${p}heroCtaSecondary`)}
            </a>
          </div>
          <ul className={styles.heroStats}>
            <li className={styles.heroStat}>
              <span className={styles.heroStatDot} aria-hidden />
              {t(`${p}statStocks`)}
            </li>
            <li className={styles.heroStat}>
              <span className={styles.heroStatDot} aria-hidden />
              {t(`${p}statStandard`)}
            </li>
          </ul>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="fb-what-heading">
        <div className={styles.inner}>
          <span className={styles.sectionKicker}>{t(`${p}whatYouGetKicker`)}</span>
          <h2 id="fb-what-heading" className={styles.sectionTitle}>
            {t(`${p}whatYouGetTitle`)}
          </h2>
          <p className={styles.sectionSubtitle}>{t(`${p}whatYouGetSubtitle`)}</p>
          <div className={styles.featureGrid}>
            {FEATURE_KEYS.map((key) => {
              const Icon = FEATURE_ICONS[key];
              return (
                <article key={key} className={styles.featureCard}>
                  <span className={styles.featureIcon} aria-hidden>
                    <Icon />
                  </span>
                  <h3 className={styles.featureTitle}>
                    {t(`${p}features.${key}.title`)}
                  </h3>
                  <p className={styles.featureText}>
                    {t(`${p}features.${key}.text`)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <TrustedBrokers />

      <section className={styles.whySection} aria-labelledby="fb-why-heading">
        <div className={styles.inner}>
          <div className={styles.whyHeading}>
            <span className={styles.sectionKicker}>{t(`${p}whyKicker`)}</span>
            <h2 id="fb-why-heading" className={styles.sectionTitle}>
              {t(`${p}whyTitle`)}
            </h2>
          </div>
          <div className={styles.whyList}>
            {WHY_KEYS.map((key, index) => {
              const isReverse = index % 2 === 1;
              return (
                <div
                  key={key}
                  className={`${styles.whyRow} ${isReverse ? styles.whyRowReverse : ""}`}
                >
                  <div className={styles.whyVisual}>
                    <img
                      src={WHY_IMAGES[key]}
                      alt={t(`${p}whyItems.${key}.visualAlt`)}
                      className={styles.whyImage}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className={styles.whyCopy}>
                    <span className={styles.whyStep} aria-hidden>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className={styles.whyTitle}>
                      {t(`${p}whyItems.${key}.title`)}
                    </h3>
                    <p className={styles.whyText}>
                      {t(`${p}whyItems.${key}.text`)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection} aria-labelledby="fb-cta-heading">
        <div className={styles.ctaInner}>
          <h2 id="fb-cta-heading" className={styles.ctaTitle}>
            {t(`${p}ctaTitle`)}
          </h2>
          <p className={styles.ctaSubtitle}>{t(`${p}ctaSubtitle`)}</p>
          <a
            href={B2B_BASE}
            className={styles.ctaButton}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackForBusinessCtaClicked({
                cta_id: "cta_section",
                cta_location: "cta_section",
                cta_label: t(`${p}ctaButton`),
                destination: B2B_BASE,
              })
            }
          >
            {t(`${p}ctaButton`)} →
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="fb-plans-heading">
        <div className={styles.inner}>
          <div className={styles.planGrid}>
            <article className={styles.planCard}>
              <CloudServerOutlined
                style={{ fontSize: 24, color: "var(--app-brand)" }}
                aria-hidden
              />
              <h2 id="fb-plans-heading" className={styles.planTitle}>
                {t(`${p}plansDevelopersTitle`)}
              </h2>
              <p className={styles.planText}>{t(`${p}plansDevelopersText`)}</p>
              <a
                href={`${B2B_BASE}/pricing?mode=personal`}
                className={styles.planLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackForBusinessCtaClicked({
                    cta_id: "plan_developers",
                    cta_location: "plans",
                    cta_label: t(`${p}plansDevelopersCta`),
                    destination: `${B2B_BASE}/pricing?mode=personal`,
                  })
                }
              >
                {t(`${p}plansDevelopersCta`)} →
              </a>
            </article>
            <article className={`${styles.planCard} ${styles.planCardHighlight}`}>
              <SafetyCertificateOutlined
                style={{ fontSize: 24, color: "var(--app-brand)" }}
                aria-hidden
              />
              <h2 className={styles.planTitle}>{t(`${p}plansBusinessTitle`)}</h2>
              <p className={styles.planText}>{t(`${p}plansBusinessText`)}</p>
              <a
                href={`${B2B_BASE}/pricing?mode=business`}
                className={styles.planLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackForBusinessCtaClicked({
                    cta_id: "plan_business",
                    cta_location: "plans",
                    cta_label: t(`${p}plansBusinessCta`),
                    destination: `${B2B_BASE}/pricing?mode=business`,
                  })
                }
              >
                {t(`${p}plansBusinessCta`)} →
              </a>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.faqSection} aria-labelledby="fb-faq-heading">
        <div className={styles.inner}>
          <div className={styles.faqHeader}>
            <h2 id="fb-faq-heading" className={styles.sectionTitle}>
              {t(`${p}faqTitle`)}
            </h2>
            <p className={styles.sectionSubtitle}>{t(`${p}faqSubtitle`)}</p>
          </div>
          <Collapse
            className={styles.faqCollapse}
            bordered={false}
            defaultActiveKey={["q1"]}
            expandIconPosition="end"
            items={faqItems}
          />
        </div>
      </section>
    </article>
  );
}
