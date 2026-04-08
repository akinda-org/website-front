import { Link } from "react-router-dom";
import { SEO_CONFIG } from "../../../../../components/SEO/constants";
import { Paths } from "../../../../../router/paths";
import {
  APP_STORE_URL,
  HomeStaticAssets,
  PLAY_STORE_URL,
} from "../../figmaAssets";
import styles from "./Landing.module.css";

const MARKETING = SEO_CONFIG.siteUrl;

const FOOTER_NAV = [
  { label: "About us", href: `${MARKETING}/about`, external: true },
  { label: "About founder", href: `${MARKETING}/about-founder`, external: true },
  { label: "Our mission", href: `${MARKETING}/mission`, external: true },
  {
    label: "Contact us",
    href: "mailto:support@akinda.io",
    external: true,
  },
  {
    label: "Our Screening Methodology",
    href: Paths.SCREENING,
    external: false,
  },
  { label: "Privacy policy", href: `${MARKETING}/privacy`, external: true },
] as const;

const SOCIAL_LINKS: { href: string; icon: string; label: string }[] = [
  { href: "https://x.com/akindaio", icon: HomeStaticAssets.footerSocial.x, label: "X" },
  {
    href: "https://www.linkedin.com/company/akinda",
    icon: HomeStaticAssets.footerSocial.linkedin,
    label: "LinkedIn",
  },
  {
    href: "https://www.facebook.com/akinda.io",
    icon: HomeStaticAssets.footerSocial.facebook,
    label: "Facebook",
  },
  {
    href: "https://www.instagram.com/akinda.io",
    icon: HomeStaticAssets.footerSocial.instagram,
    label: "Instagram",
  },
  {
    href: "https://www.youtube.com/@akindaio",
    icon: HomeStaticAssets.footerSocial.youtube,
    label: "YouTube",
  },
  {
    href: "https://www.reddit.com/r/akinda",
    icon: HomeStaticAssets.footerSocial.reddit,
    label: "Reddit",
  },
];

export const LandingFooter = () => {
  const year = new Date().getFullYear();
  const s = HomeStaticAssets;

  return (
    <footer className={styles.landingFooter} role="contentinfo">
      <div className={styles.landingFooterInner}>
        <div className={styles.landingFooterTop}>
          <div className={styles.landingFooterBrand}>
            <div className={styles.landingFooterLogoRow}>
              <img
                src={s.footerLogo}
                alt="Akinda"
                width={160}
                height={20}
                className={styles.landingFooterLogo}
              />
            </div>
            <p className={styles.landingFooterTagline}>
              Screen, analyze and track global stocks based on transparent
              Islamic financial criteria.
            </p>
            <nav
              className={styles.landingFooterNav}
              aria-label="Footer navigation"
            >
              {FOOTER_NAV.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className={styles.landingFooterNavLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={styles.landingFooterNavLink}
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </div>
          <div className={styles.landingFooterApps}>
            <p className={styles.landingFooterAppsTitle}>Get the app</p>
            <div className={styles.landingFooterBadges}>
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.landingFooterBadgeLink}
              >
                <img
                  src={s.appStoreBadge}
                  alt="Download on the App Store"
                  width={120}
                  height={40}
                  className={styles.landingFooterBadgeImg}
                />
              </a>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.landingFooterBadgeLink}
              >
                <img
                  src={s.googlePlayBadge}
                  alt="Get it on Google Play"
                  width={135}
                  height={40}
                  className={styles.landingFooterBadgeImg}
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.landingFooterInner}>
        <div className={styles.landingFooterLegal}>
          <p>
            All investments involve risk, including the potential loss of
            principal. The value of securities and other investments may
            fluctuate due to market conditions, economic factors, or other
            external influences, and past performance is not indicative of
            future results. The materials, data, and information made available
            on the Platform are provided solely for general informational and
            educational purposes and shall not be construed as investment
            advice, a recommendation to buy or sell any security, or a
            solicitation to engage in any transaction. Users are solely
            responsible for their investment decisions and are strongly
            encouraged to seek independent legal, financial, and tax advice
            before making any investment.
          </p>
          <p>
            Akinda does not guarantee the accuracy, timeliness, or completeness
            of any information made available on the Platform. Information is
            subject to change without notice. Reasonable efforts are made to
            maintain the integrity of the content; however, Akinda assumes no
            responsibility for errors, misprints, or out-of-date information
            provided on the Platform. The Platform may include data, products,
            services, or other content provided by third-party sources. Akinda
            does not control or assume responsibility for any third-party
            content. All products, services, and content obtained from
            third-party content are provided &quot;as is&quot; without warranty
            of any kind, express or implied, including, but not limited to,
            implied warranties of merchantability, fitness for a particular
            purpose, title, non-infringement, security, or accuracy.
          </p>
          <p>
            PLEASE READ THIS FULL DISCLOSURE CAREFULLY BEFORE USING THIS
            SERVICE. BY USING THE SERVICE OR CLICKING AGREE, YOU ARE AGREEING TO
            BE BOUND BY THESE DISCLOSURES AND ALL TERMS AND CONDITIONS ON THIS
            WEBSITE/PLATFORM.
          </p>
          <p>
            All trademarks, service marks, trade names, and logos displayed on
            the Platform are the property of their respective owners.
            References to third-party products, services, or providers do not
            constitute endorsement or recommendation by Akinda.
            <br />
            <br />
            Akinda is owned and operated by Akinda Capital Technologies LLC
            registered in Dover, Delaware, United States.
            <br />
            <br />
          </p>
          <p>
            Please visit our{" "}
            <a
              href={`${MARKETING}/disclosures`}
              className={styles.landingFooterLegalLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Disclosures Page
            </a>{" "}
            for further information.
          </p>
        </div>
      </div>

      <div className={styles.landingFooterInner}>
        <div className={styles.landingFooterBottom}>
          <p className={styles.landingFooterCopyright}>
            © {year} Akinda. All rights reserved.
          </p>
          <div className={styles.landingFooterSocials}>
            {SOCIAL_LINKS.map(({ href, icon, label }) => (
              <a
                key={label}
                href={href}
                className={styles.landingFooterSocialLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                <img src={icon} alt="" width={24} height={24} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
