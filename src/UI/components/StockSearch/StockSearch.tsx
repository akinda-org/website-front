import { AutoComplete, Spin } from "antd";
import { createUseStyles } from "react-jss";
import { Input } from "../CustomAntdComponents/Input";
import { SearchIcon } from "../../../assets/icons";
import { useStockSearch } from "../../../hooks/useStockSearch";

const useStyles = createUseStyles({
  searchInput: {
    width: "100%",
  },
});

interface StockSearchProps {
  /**
   * Width of the search input
   * @default "320px"
   */
  width?: string | number;
  /**
   * Placeholder text
   * @default "Search stocks..."
   */
  placeholder?: string;
  /**
   * Callback when a stock is selected
   */
  onSelect?: (symbol: string) => void;
  /**
   * Debounce delay in milliseconds
   * @default 300
   */
  debounceMs?: number;
  /**
   * Custom className for the AutoComplete component
   */
  className?: string;
  /**
   * Custom className for the Input component
   */
  inputClassName?: string;
  /**
   * Size of the input
   */
  size?: "small" | "middle" | "large";
  /**
   * Custom style for the AutoComplete component
   */
  style?: React.CSSProperties;
}

/**
 * Reusable stock search component with autocomplete
 */
export const StockSearch: React.FC<StockSearchProps> = ({
  width = "320px",
  placeholder = "Search stocks...",
  onSelect,
  debounceMs = 300,
  className,
  inputClassName,
  size,
  style,
}) => {
  const classes = useStyles();
  const { searchValue, searchOptions, isLoading, handleSearch, handleSelect } =
    useStockSearch({
      debounceMs,
      onSelect,
    });

  const notFoundContent =
    searchValue.length > 0 && !isLoading
      ? "No stocks found"
      : isLoading
      ? "Searching..."
      : null;

  return (
    <AutoComplete
      options={searchOptions}
      onSearch={handleSearch}
      onSelect={handleSelect}
      value={searchValue}
      style={{ width, ...style }}
      notFoundContent={notFoundContent}
      filterOption={false}
      className={className}
    >
      <Input
        prefix={isLoading ? <Spin size="small" /> : <SearchIcon />}
        placeholder={placeholder}
        className={inputClassName || classes.searchInput}
        size={size}
      />
    </AutoComplete>
  );
};
