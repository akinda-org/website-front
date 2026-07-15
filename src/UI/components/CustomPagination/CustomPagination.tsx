import React from "react";
import { createUseStyles } from "react-jss";
import classNames from "classnames";
import { useTranslation } from "react-i18next";
import CustomSelect from "../CustomSelect/CustomSelect";

/**
 * CustomPagination component props
 */
interface CustomPaginationProps {
  /** Current active page (1-indexed) */
  current: number;
  /** Total number of items */
  total: number;
  /** Number of items per page */
  pageSize?: number;
  /** Available options for rows per page */
  pageSizeOptions?: number[];
  /** Callback when page size changes */
  onPageSizeChange?: (pageSize: number) => void;
  /** Callback when page changes */
  onChange: (page: number) => void;
  /** Additional CSS class */
  className?: string;
}

const useStyles = createUseStyles({
  wrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 24px 16px",
    border: "1px solid var(--app-border)",
    borderBottomLeftRadius: "8px",
    borderBottomRightRadius: "8px",
    borderTop: "none",
    background: "var(--app-surface)",
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    "@media (max-width: 768px)": {
      justifyContent: "flex-start",
      padding: "8px 4px",
    },
  },
  paginationGroup: {
    display: "flex",
    alignItems: "stretch",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    isolation: "isolate",
    background: "var(--app-surface)",
    flexShrink: 0,
    "@media (max-width: 768px)": {
      overflowX: "auto",
      WebkitOverflowScrolling: "touch",
      maxWidth: "100%",
    },
  },
  button: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    minWidth: "40px",
    padding: "8px",
    backgroundColor: "var(--app-surface)",
    borderRight: "1px solid var(--app-border)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Inter', sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "var(--app-text)",
    userSelect: "none",
    flexShrink: 0,

    "&:last-child": {
      borderRight: "none",
    },

    "&:hover:not($disabled):not($active)": {
      backgroundColor: "var(--app-surface-muted)",
    },

    "&:active:not($disabled)": {
      backgroundColor: "var(--app-bg)",
    },
  },
  prevNextButton: {
    extend: "button",
    gap: "6px",
    paddingLeft: "14px",
    paddingRight: "16px",
    color: "var(--app-text-heading)",
    flexShrink: 0,
    background: "var(--app-surface)",
    "@media (max-width: 768px)": {
      minWidth: "36px",
      paddingLeft: "8px",
      paddingRight: "8px",
    },
  },
  nextButton: {
    extend: "prevNextButton",
    paddingLeft: "16px",
    paddingRight: "14px",
    "@media (max-width: 768px)": {
      paddingLeft: "8px",
      paddingRight: "8px",
    },
  },
  prevNextLabel: {
    "@media (max-width: 768px)": {
      display: "none",
    },
  },
  active: {
    backgroundColor: "var(--app-surface-muted)",
    cursor: "default",
  },
  disabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  icon: {
    width: "20px",
    height: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--app-text-muted)",
    "& svg path": {
      stroke: "currentColor",
    },
  },
  selectWrapper: {
    minWidth: "109px !important",
  },
});

/**
 * Arrow Left Icon
 */
const ArrowLeftIcon: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15.8332 10H4.1665M4.1665 10L9.99984 15.8333M4.1665 10L9.99984 4.16667"
      stroke="currentColor"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Arrow Right Icon
 */
const ArrowRightIcon: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4.1665 10H15.8332M15.8332 10L9.99984 4.16667M15.8332 10L9.99984 15.8333"
      stroke="currentColor"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Generate pagination items with smart ellipsis
 */
const getPaginationItems = (
  current: number,
  total: number,
): (number | string)[] => {
  const items: (number | string)[] = [];
  const showEllipsis = total > 7;

  if (!showEllipsis) {
    // Show all pages if total <= 7
    for (let i = 1; i <= total; i++) {
      items.push(i);
    }
    return items;
  }

  // Always show first page
  items.push(1);

  if (current <= 3) {
    // Near the start: 1 2 3 ... 9 10
    items.push(2, 3);
    items.push("...");
    items.push(total - 1, total);
  } else if (current >= total - 2) {
    // Near the end: 1 2 ... 8 9 10
    items.push("...");
    items.push(total - 2, total - 1, total);
  } else {
    // In the middle: 1 ... 4 5 6 ... 10
    items.push("...");
    items.push(current - 1, current, current + 1);
    items.push("...");
    items.push(total);
  }

  return items;
};

/**
 * CustomPagination component
 * A reusable pagination component following Akinda design system
 */
export const CustomPagination: React.FC<CustomPaginationProps> = ({
  current,
  total,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  onChange,
  className,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();

  const effectivePageSize = pageSize || 10;
  const totalPages = Math.ceil(total / effectivePageSize);
  const options = pageSizeOptions ?? [10, 20, 50];

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === current) {
      return;
    }
    onChange(page);
  };

  const paginationItems = getPaginationItems(current, totalPages);

  const canGoPrev = current > 1;
  const canGoNext = current < totalPages;

  return (
    <div className={classNames(classes.wrapper, className)}>
      <div>
        {onPageSizeChange && (
          <CustomSelect
            className={classes.selectWrapper}
            value={String(pageSize)}
            onChange={(value) => {
              if (!value) return;
              const nextSize = Number(value);
              if (Number.isNaN(nextSize)) return;
              if (onPageSizeChange) {
                onPageSizeChange(nextSize);
              }
            }}
            options={options.map((size) => ({
              label: String(size),
              value: String(size),
            }))}
          />
        )}
      </div>
      <div className={classes.paginationGroup}>
        {/* Previous Button */}
        <button
          className={classNames(classes.prevNextButton, {
            [classes.disabled]: !canGoPrev,
          })}
          onClick={() => handlePageChange(current - 1)}
          disabled={!canGoPrev}
          aria-label={t("pages.common.pagination.previous")}
        >
          <span className={classes.icon}>
            <ArrowLeftIcon />
          </span>
          <span className={classes.prevNextLabel}>
            {t("pages.common.pagination.previous")}
          </span>
        </button>

        {/* Page Numbers */}
        {paginationItems.map((item, index) => {
          if (item === "...") {
            return (
              <div
                key={`ellipsis-${index}`}
                className={classes.button}
                style={{ cursor: "default" }}
              >
                ...
              </div>
            );
          }

          const pageNumber = item as number;
          const isActive = pageNumber === current;

          return (
            <button
              key={pageNumber}
              className={classNames(classes.button, {
                [classes.active]: isActive,
              })}
              onClick={() => handlePageChange(pageNumber)}
              aria-label={`Page ${pageNumber}`}
              aria-current={isActive ? "page" : undefined}
            >
              {pageNumber}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          className={classNames(classes.nextButton, {
            [classes.disabled]: !canGoNext,
          })}
          onClick={() => handlePageChange(current + 1)}
          disabled={!canGoNext}
          aria-label={t("pages.common.pagination.next")}
        >
          <span className={classes.prevNextLabel}>
            {t("pages.common.pagination.next")}
          </span>
          <span className={classes.icon}>
            <ArrowRightIcon />
          </span>
        </button>
      </div>
    </div>
  );
};
