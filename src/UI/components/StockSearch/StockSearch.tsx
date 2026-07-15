import { useState, useRef, useEffect, useCallback } from "react";
import {
  trackSearchAbandoned,
  trackSearchInitiated,
  trackSearchResultClicked,
} from "../../../analytics/amplitudeTracking";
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
    border: "1px solid var(--app-border-muted)",
    background: "var(--app-surface)",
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
      background: "var(--app-bg)",
    },
  },
  optionActive: {
    background: "var(--app-segmented-track)",
    "&:hover": {
      background: "var(--app-segmented-track)",
    },
  },
  optionLabel: {
    flex: 1,
    fontFamily: '"Inter", sans-serif',
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: "var(--app-text)",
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
  /**
   * Where the search UI lives (for analytics)
   * @default "navbar"
   */
  searchLocation?: string;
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
  searchLocation = "navbar",
}) => {
  const classes = useStyles();
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const searchSessionStartedAtRef = useRef<number | null>(null);
  const lastTrackedQueryRef = useRef<string>("");
  const hasSelectedResultRef = useRef(false);
  const { searchValue, searchOptions, isLoading, handleSearch, clearSearch } =
    useStockSearch({
      debounceMs,
      onSelect: (symbol) => {
        onSelect?.(symbol);
        setIsSelectOpen(false);
      },
    });

  useEffect(() => {
    if (searchValue.length === 0) {
      searchSessionStartedAtRef.current = null;
      lastTrackedQueryRef.current = "";
      hasSelectedResultRef.current = false;
      return;
    }

    if (searchSessionStartedAtRef.current === null) {
      searchSessionStartedAtRef.current = Date.now();
      hasSelectedResultRef.current = false;
    }
  }, [searchValue]);

  useEffect(() => {
    if (searchValue.length === 0 || isLoading) return;
    if (lastTrackedQueryRef.current === searchValue) return;

    lastTrackedQueryRef.current = searchValue;
    trackSearchInitiated({
      search_query: searchValue,
      query_length: searchValue.length,
      search_location: searchLocation,
    });
  }, [searchValue, isLoading, searchLocation]);

  const trackAbandonmentIfNeeded = useCallback(() => {
    if (
      searchValue.length === 0 ||
      hasSelectedResultRef.current ||
      searchSessionStartedAtRef.current === null
    ) {
      return;
    }

    trackSearchAbandoned({
      search_query: searchValue,
      query_length: searchValue.length,
      time_spent_ms: Date.now() - searchSessionStartedAtRef.current,
      search_location: searchLocation,
    });
    searchSessionStartedAtRef.current = null;
    lastTrackedQueryRef.current = "";
  }, [searchValue, searchLocation]);

  // Handle click outside to close select
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        trackAbandonmentIfNeeded();
        setIsSelectOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [trackAbandonmentIfNeeded]);

  // Open select when there are search results and focus first option
  useEffect(() => {
    if (searchOptions.length > 0 && searchValue.length > 0) {
      setIsSelectOpen(true);
      setHighlightedIndex(0); // Focus first option by default
    } else if (searchValue.length === 0) {
      setIsSelectOpen(false);
      setHighlightedIndex(-1);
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
    (value: string, position: number) => {
      const startedAt = searchSessionStartedAtRef.current ?? Date.now();
      hasSelectedResultRef.current = true;
      trackSearchResultClicked({
        search_query: searchValue,
        result_clicked: value,
        result_position: position,
        time_to_click_ms: Date.now() - startedAt,
        search_location: searchLocation,
      });
      onSelect?.(value);
      setIsSelectOpen(false);
      clearSearch();
      searchSessionStartedAtRef.current = null;
      lastTrackedQueryRef.current = "";
    },
    [onSelect, clearSearch, searchValue, searchLocation],
  );

  const handleInputFocus = () => {
    if (searchOptions.length > 0 && searchValue.length > 0) {
      setIsSelectOpen(true);
    }
  };

  // Scroll to highlighted option
  useEffect(() => {
    if (
      highlightedIndex >= 0 &&
      optionRefs.current[highlightedIndex] &&
      dropdownRef.current
    ) {
      const optionElement = optionRefs.current[highlightedIndex];
      const dropdownElement = dropdownRef.current;
      const optionTop = optionElement.offsetTop;
      const optionHeight = optionElement.offsetHeight;
      const dropdownScrollTop = dropdownElement.scrollTop;
      const dropdownHeight = dropdownElement.clientHeight;

      // Scroll if option is above visible area
      if (optionTop < dropdownScrollTop) {
        dropdownElement.scrollTo({
          top: optionTop,
          behavior: "smooth",
        });
      }
      // Scroll if option is below visible area
      else if (optionTop + optionHeight > dropdownScrollTop + dropdownHeight) {
        dropdownElement.scrollTo({
          top: optionTop + optionHeight - dropdownHeight,
          behavior: "smooth",
        });
      }
    }
  }, [highlightedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isSelectOpen || searchOptions.length === 0) {
      if (e.key === "ArrowDown" && searchOptions.length > 0) {
        setIsSelectOpen(true);
        setHighlightedIndex(0);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < searchOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < searchOptions.length) {
          handleOptionClick(
            searchOptions[highlightedIndex].value,
            highlightedIndex + 1,
          );
        }
        break;
      case "Escape":
        e.preventDefault();
        trackAbandonmentIfNeeded();
        setIsSelectOpen(false);
        setHighlightedIndex(-1);
        break;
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
        onKeyDown={handleKeyDown}
      />
      {isSelectOpen && searchValue.length > 0 && (
        <div ref={dropdownRef} className={classes.dropdown}>
          {isLoading ? (
            <div className={classes.loading}>Searching...</div>
          ) : searchOptions.length === 0 ? (
            <div className={classes.empty}>No stocks found</div>
          ) : (
            searchOptions.map((option, index) => (
              <div
                key={option.value}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                className={classes.optionWrapper}
                onMouseDown={() => {
                  hasSelectedResultRef.current = true;
                }}
                onClick={() => handleOptionClick(option.value, index + 1)}
              >
                <div
                  className={`${classes.option} ${
                    index === highlightedIndex ? classes.optionActive : ""
                  }`}
                >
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
