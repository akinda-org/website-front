import { AutoComplete, Spin } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSearchStocks } from "../../../../../api/services/stock-analysis.hooks";
import { SearchIcon } from "../../../../../assets/icons";
import { Input } from "../../../../components/CustomAntdComponents/Input";
import { PathGenerators } from "../../../../../router/paths";
import styles from "./HomeHero.module.css";

export const HomeHero: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchValue, setSearchValue] = useState("");

  // Search stocks with debounce
  const { data: searchResponse, isLoading: searchLoading } =
    useSearchStocks(searchQuery);

  // Transform search results to autocomplete options
  const searchOptions = useMemo(() => {
    if (!searchResponse?.data) return [];
    return searchResponse.data.map((stock) => ({
      value: stock.symbol,
      label: `${stock.symbol} - ${stock.name}`,
      stock: stock,
    }));
  }, [searchResponse]);

  // Debounce search query
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchValue.length > 0) {
        setSearchQuery(searchValue);
      } else {
        setSearchQuery("");
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchValue]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
  };

  const handleSelect = (value: string) => {
    navigate(PathGenerators.SYMBOL(value));
    setSearchValue("");
    setSearchQuery("");
  };

  return (
    <div className={styles.hero}>
      <div className={styles.content}>
        <p className={styles.subtitle}>
          Accurate information on 100,000+ stocks and funds, including all the
          companies in the S&P500 index. See stock prices, news, financials,
          forecasts, charts and more.
        </p>
        <div className={styles.searchContainer}>
          <AutoComplete
            options={searchOptions}
            onSearch={handleSearch}
            onSelect={handleSelect}
            value={searchValue}
            className={styles.autocomplete}
            notFoundContent={
              searchQuery.length > 0 && !searchLoading
                ? "No stocks found"
                : searchLoading
                ? "Searching..."
                : null
            }
            filterOption={false}
          >
            <Input
              prefix={searchLoading ? <Spin size="small" /> : <SearchIcon />}
              placeholder="Search stocks..."
              className={styles.searchInput}
              size="large"
            />
          </AutoComplete>
        </div>
      </div>
    </div>
  );
};
