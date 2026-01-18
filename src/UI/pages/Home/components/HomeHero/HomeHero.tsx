import { useNavigate } from "react-router-dom";
import { PathGenerators } from "../../../../../router/paths";
import { StockSearch } from "../../../../components/StockSearch";
import styles from "./HomeHero.module.css";

export const HomeHero: React.FC = () => {
  const navigate = useNavigate();

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  return (
    <div className={styles.hero}>
      <div className={styles.content}>
        <h1 className={styles.title}>
          Halal Investment Platform for Stocks
        </h1>
        <h2 className={styles.subtitle}>
          Accurate information on 100,000+ stocks and funds, including all the
          companies in the S&P500 index. See stock prices, news, financials,
          forecasts, charts and more.
        </h2>
        <div className={styles.searchContainer}>
          <StockSearch
            width="100%"
            placeholder="Search stocks..."
            onSelect={handleStockSelect}
            className={styles.autocomplete}
            inputClassName={styles.searchInput}
            size="large"
          />
        </div>
      </div>
    </div>
  );
};
