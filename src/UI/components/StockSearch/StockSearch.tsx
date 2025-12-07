import { useState, useRef, useEffect, useCallback } from "react";
import { Spin } from "antd";
import { createUseStyles } from "react-jss";
import { Input } from "../CustomAntdComponents/Input";
import { SearchIcon } from "../../../assets/icons";
import { useStockSearch } from "../../../hooks/useStockSearch";

const useStyles = createUseStyles({
  container: {
    position: "relative",
    width: "100%",
  },
  searchInput: {
    width: "100%",
  },
  dropdown: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "100%",
    maxHeight: "200px",
    overflowY: "auto",
    border: "1px solid #eaecf0",
    background: "#fff",
    zIndex: 1000,
    borderRadius: "8px",
    marginTop: "4px",
    padding: "4px 0",
    boxShadow:
      "0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)",
  },
  optionWrapper: {
    padding: "2px 6px",
    cursor: "pointer",
  },
  option: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: "8px 10px 8px 8px",
    borderRadius: "6px",
    transition: "background-color 0.2s",
    minHeight: "24px",
    "&:hover": {
      background: "#f9fafb",
    },
  },
  optionLabel: {
    flex: 1,
    fontFamily: '"Inter", sans-serif',
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: "#101828",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  empty: {
    padding: "8px 12px",
    fontSize: "14px",
    color: "#999",
    textAlign: "center",
  },
  loading: {
    padding: "8px 12px",
    fontSize: "14px",
    color: "#999",
    textAlign: "center",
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
 * Reusable stock search component with autocomplete using CustomSelect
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
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { searchValue, searchOptions, isLoading, handleSearch, clearSearch } =
    useStockSearch({
      debounceMs,
      onSelect: (symbol) => {
        onSelect?.(symbol);
        setIsSelectOpen(false);
      },
    });

  // Handle click outside to close select
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsSelectOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Open select when there are search results
  useEffect(() => {
    if (searchOptions.length > 0 && searchValue.length > 0) {
      setIsSelectOpen(true);
    } else if (searchValue.length === 0) {
      setIsSelectOpen(false);
    }
  }, [searchOptions.length, searchValue.length]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    handleSearch(value);
    if (value.length === 0) {
      clearSearch();
    }
  };

  const handleOptionClick = useCallback(
    (value: string) => {
      onSelect?.(value);
      setIsSelectOpen(false);
      clearSearch();
    },
    [onSelect, clearSearch]
  );

  const handleInputFocus = () => {
    if (searchOptions.length > 0 && searchValue.length > 0) {
      setIsSelectOpen(true);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`${classes.container} ${className || ""}`}
      style={{ width, ...style }}
    >
      <Input
        prefix={isLoading ? <Spin size="small" /> : <SearchIcon />}
        placeholder={placeholder}
        className={inputClassName || classes.searchInput}
        size={size}
        value={searchValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
      />
      {isSelectOpen && searchValue.length > 0 && (
        <div className={classes.dropdown}>
          {isLoading ? (
            <div className={classes.loading}>Searching...</div>
          ) : searchOptions.length === 0 ? (
            <div className={classes.empty}>No stocks found</div>
          ) : (
            searchOptions.map((option) => (
              <div
                key={option.value}
                className={classes.optionWrapper}
                onClick={() => handleOptionClick(option.value)}
              >
                <div className={classes.option}>
                  <span className={classes.optionLabel}>{option.label}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
