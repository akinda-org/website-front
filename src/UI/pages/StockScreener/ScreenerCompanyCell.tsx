import { Avatar } from "antd";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import { resolveStockLogoUrl } from "../../../utils/stockLogo";
import styles from "./stockScreener.module.css";

type ScreenerCompanyCellProps = {
  company: string;
  ticker: string;
  logoURL?: string;
};

export const ScreenerCompanyCell = ({
  company,
  ticker,
  logoURL,
}: ScreenerCompanyCellProps) => {
  const initial = (company || ticker || "?").charAt(0).toUpperCase();
  const logoSrc = resolveStockLogoUrl(logoURL, ticker);

  return (
    <div className={styles.companyCell}>
      <Avatar src={logoSrc} className={styles.companyAvatar}>
        {initial}
      </Avatar>
      <div className={styles.companyInfo}>
        <span className={styles.companyName} title={company}>
          {company || "-"}
        </span>
        {ticker ? (
          <Link
            className={styles.tickerLink}
            to={PathGenerators.SYMBOL(ticker)}
          >
            <span className={styles.companyTicker}>{ticker}</span>
          </Link>
        ) : (
          <span className={styles.companyTicker}>{ticker}</span>
        )}
      </div>
    </div>
  );
};
