import { Button, DatePicker, Dropdown } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { parseAsString, useQueryStates } from "nuqs";
import React, { useState } from "react";
import { CalendarIcon } from "../../../assets/icons";
import styles from "./index.module.css";

const { RangePicker } = DatePicker;

interface DashboardFilterProps {
  onFiltersChange?: () => void;
}

/**
 * DashboardFilter component for filtering dashboard data
 * Uses nuqs for URL state management to persist filters across navigation
 */
export const DashboardFilter: React.FC<DashboardFilterProps> = ({
  onFiltersChange,
}) => {
  const [filterState, setFilterState] = useQueryStates({
    filter: parseAsString.withDefault("month"),
    start_date: parseAsString,
    end_date: parseAsString,
    compare: parseAsString.withDefault("previous_period"),
  });

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Parse dates from URL
  const startDate = filterState.start_date
    ? dayjs(filterState.start_date)
    : null;
  const endDate = filterState.end_date ? dayjs(filterState.end_date) : null;

  // Handle date range change
  const handleDateRangeChange = (
    dates: [Dayjs | null, Dayjs | null] | null,
  ) => {
    if (dates && dates[0] && dates[1]) {
      setFilterState({
        filter: "daterange",
        start_date: dates[0].format("YYYY-MM-DD"),
        end_date: dates[1].format("YYYY-MM-DD"),
      });
      setIsDatePickerOpen(false);
      onFiltersChange?.();
    }
  };

  // Handle quick filter selection
  const handleQuickFilter = (filterType: string) => {
    setFilterState({
      filter: filterType,
      start_date: null,
      end_date: null,
    });
    setIsDatePickerOpen(false);
    onFiltersChange?.();
  };

  // Get display text for date filter
  const getDateDisplayText = () => {
    if (filterState.filter === "daterange" && startDate && endDate) {
      return `Date: Custom (${startDate.format("MMM D")} - ${endDate.format("MMM D")})`;
    }

    switch (filterState.filter) {
      case "today":
        return "Date: Today";
      case "week":
        return "Date: This Week";
      case "month":
        return "Date: This Month";
      case "last_month":
        return "Date: Last Month";
      case "year":
        return "Date: This Year";
      default:
        return "Date: This Month";
    }
  };

  // Get display text for compare filter
  // const getCompareDisplayText = () => {
  //   switch (filterState.compare) {
  //     case "none":
  //       return "Compare: None";
  //     case "previous_period":
  //       return "Compare: Previous Period";
  //     case "previous_year":
  //       return "Compare: Previous Year";
  //     case "custom":
  //       return "Compare: Custom";
  //     default:
  //       return "Compare: Previous Period";
  //   }
  // };

  // Date picker dropdown content
  const datePickerContent = (
    <div className={styles.datePickerDropdown}>
      <div className={styles.quickFilters}>
        <button
          className={`${styles.quickFilterButton} ${filterState.filter === "today" ? styles.active : ""}`}
          onClick={() => handleQuickFilter("today")}
        >
          Today
        </button>
        <button
          className={`${styles.quickFilterButton} ${filterState.filter === "week" ? styles.active : ""}`}
          onClick={() => handleQuickFilter("week")}
        >
          This Week
        </button>
        <button
          className={`${styles.quickFilterButton} ${filterState.filter === "month" ? styles.active : ""}`}
          onClick={() => handleQuickFilter("month")}
        >
          This Month
        </button>
        <button
          className={`${styles.quickFilterButton} ${filterState.filter === "last_month" ? styles.active : ""}`}
          onClick={() => handleQuickFilter("last_month")}
        >
          Last Month
        </button>
        <button
          className={`${styles.quickFilterButton} ${filterState.filter === "year" ? styles.active : ""}`}
          onClick={() => handleQuickFilter("year")}
        >
          This Year
        </button>
      </div>
      <div className={styles.divider} />
      <div className={styles.customRange}>
        <p className={styles.customRangeLabel}>Custom Range</p>
        <RangePicker
          value={startDate && endDate ? [startDate, endDate] : null}
          onChange={handleDateRangeChange}
          format="YYYY-MM-DD"
          style={{ width: "100%" }}
        />
      </div>
    </div>
  );

  // Compare dropdown menu
  // const compareMenuItems: MenuProps["items"] = [
  //   {
  //     key: "none",
  //     label: "None",
  //     onClick: () => {
  //       setFilterState({ compare: "none" });
  //       onFiltersChange?.();
  //     },
  //   },
  //   {
  //     key: "previous_period",
  //     label: "Previous Period",
  //     onClick: () => {
  //       setFilterState({ compare: "previous_period" });
  //       onFiltersChange?.();
  //     },
  //   },
  //   {
  //     key: "previous_year",
  //     label: "Previous Year",
  //     onClick: () => {
  //       setFilterState({ compare: "previous_year" });
  //       onFiltersChange?.();
  //     },
  //   },
  // ];

  return (
    <div className={styles.container}>
      {/* Date Filter */}
      <Dropdown
        trigger={["click"]}
        open={isDatePickerOpen}
        onOpenChange={setIsDatePickerOpen}
        popupRender={() => datePickerContent}
        placement="bottomLeft"
      >
        <Button className={styles.filterButton} icon={<CalendarIcon />}>
          {getDateDisplayText()}
        </Button>
      </Dropdown>

      {/* Compare Filter */}
      {/* <Dropdown
        menu={{ items: compareMenuItems, selectedKeys: [filterState.compare] }}
        trigger={["click"]}
        placement="bottomLeft"
      >
        <Button className={styles.filterButton}>
          {getCompareDisplayText()}
          <ChevronDownIcon />
        </Button>
      </Dropdown> */}

      {/* Additional Filters Button */}
      {/* <Button className={styles.filterButton} icon={<FilterLinesIcon />}>
        Filters
      </Button> */}
    </div>
  );
};
