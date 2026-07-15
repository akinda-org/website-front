import { Collapse } from "antd";
import type { CollapseProps } from "antd";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { PathGenerators, Paths } from "../../../router/paths";
import { trackForBusinessLinkClicked } from "../../../analytics/amplitudeTracking";
import styles from "./stockScreener.module.css";

const FAQ_KEYS = ["q1", "q2", "q3", "q4", "q5"] as const;

const QUICK_LINKS = [
  { key: "topHalal", path: Paths.TOP_HALAL_STOCKS },
  { key: "stockAnalyses", path: Paths.STOCK_ANALYSES },
  { key: "readyMade", path: Paths.READY_MADE_PORTFOLIO },
  { key: "methodology", path: Paths.SHARIAH_SCREENING_METHODOLOGY },
  { key: "forBusiness", path: Paths.FOR_BUSINESS },
  { key: "academy", path: Paths.ACADEMY },
] as const;

const POPULAR_SYMBOLS = [
  "NVDA",
  "AAPL",
  "GOOGL",
  "MSFT",
  "AMZN",
  "TSLA",
  "META",
  "AVGO",
] as const;

const SeoExpandableBody = ({
  children,
  showMoreLabel,
  showLessLabel,
}: {
  children: ReactNode;
  showMoreLabel: string;
  showLessLabel: string;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div
        className={
          expanded ? styles.seoTextExpanded : styles.seoTextCollapsed
        }
      >
        {children}
      </div>
      <button
        type="button"
        className={styles.seoToggleBtn}
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        {expanded ? showLessLabel : showMoreLabel}
      </button>
    </>
  );
};

const SeoLinkList = ({
  items,
}: {
  items: { key: string; to: string; label: string; onClick?: () => void }[];
}) => (
  <ul className={styles.seoLinkList}>
    {items.map(({ key, to, label, onClick }) => (
      <li key={key} className={styles.seoLinkItem}>
        <Link to={to} className={styles.seoLink} onClick={onClick}>
          {label}
        </Link>
      </li>
    ))}
  </ul>
);

export const StockScreenerSeoContent = () => {
  const { t } = useTranslation();
  const p = "pages.stockScreener.seoContent.";

  const showMore = t(`${p}showMore`);
  const showLess = t(`${p}showLess`);

  const quickLinkItems = useMemo(
    () =>
      QUICK_LINKS.map(({ key, path }) => ({
        key,
        to: path,
        label: t(`${p}links.${key}`),
        onClick:
          key === "forBusiness"
            ? () =>
                trackForBusinessLinkClicked({
                  link_location: "stock_screener_seo",
                  destination: path,
                })
            : undefined,
      })),
    [p, t],
  );

  const popularLinkItems = useMemo(
    () =>
      POPULAR_SYMBOLS.map((symbol) => ({
        key: symbol,
        to: PathGenerators.SYMBOL(symbol),
        label: t(`${p}popularStock`, { symbol }),
      })),
    [p, t],
  );

  const faqItems: CollapseProps["items"] = useMemo(
    () =>
      FAQ_KEYS.map((key) => ({
        key,
        label: (
          <span className={styles.seoFaqQuestion}>
            {t(`${p}faq.${key}.q`)}
          </span>
        ),
        children: (
          <p className={styles.seoFaqAnswer}>{t(`${p}faq.${key}.a`)}</p>
        ),
      })),
    [p, t],
  );

  return (
    <footer className={styles.seoFooter}>
      <section className={styles.seoSection} aria-labelledby="screener-help-heading">
        <h2 id="screener-help-heading" className={styles.seoHeading}>
          {t(`${p}helpTitle`)}
        </h2>
        <SeoExpandableBody showMoreLabel={showMore} showLessLabel={showLess}>
          <p className={styles.seoParagraph}>{t(`${p}helpParagraph1`)}</p>
          <p className={styles.seoParagraph}>{t(`${p}helpParagraph2`)}</p>
          <p className={styles.seoParagraph}>{t(`${p}exploreParagraph`)}</p>
          <h3 className={styles.seoSubheading}>{t(`${p}quickLinksTitle`)}</h3>
          <SeoLinkList items={quickLinkItems} />
          <h3 className={styles.seoSubheading}>{t(`${p}popularTitle`)}</h3>
          <SeoLinkList items={popularLinkItems} />
        </SeoExpandableBody>
      </section>

      <section className={styles.seoSection} aria-labelledby="screener-faq-heading">
        <h2 id="screener-faq-heading" className={styles.seoHeading}>
          {t(`${p}faqTitle`)}
        </h2>
        <p className={styles.seoParagraphMuted}>{t(`${p}faqSubtitle`)}</p>
        <Collapse
          className={styles.seoFaqCollapse}
          bordered={false}
          expandIconPosition="end"
          items={faqItems}
        />
      </section>
    </footer>
  );
};
