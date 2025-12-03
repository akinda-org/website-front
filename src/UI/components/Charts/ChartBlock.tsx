import React from "react";
import { createUseStyles } from "react-jss";
import { Segmented } from "antd";
import { Color } from "../../../assets/colors";
import CustomSelect, { type OptionType } from "../CustomSelect/CustomSelect";
import { useIsMobile } from "../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    padding: "20px 24px 24px 24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 20px 0",
  },
  segmentedContainer: {
    marginBottom: "20px",
    "& .ant-segmented": {
      backgroundColor: "#f5f5f5",
      border: `1px solid ${Color.border.secondary}`,
      borderRadius: "8px",
      padding: "2px",
    },
    "& .ant-segmented-item": {
      borderRadius: "6px",
      border: "none",
      "&:not(.ant-segmented-item-selected)": {
        color: Color.text.quaternary["500"],
        backgroundColor: "transparent",
      },
    },
    "& .ant-segmented-item-label": {
      fontSize: "14px",
      fontWeight: 500,
      padding: "8px 16px",
    },
  },
  selectContainer: {
    marginBottom: "20px",
  },
  chartContainer: {
    width: "100%",
  },
});

export interface ChartBlockProps {
  title: string;
  timeRanges: string[];
  selectedTimeRange: string;
  onTimeRangeChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export const ChartBlock: React.FC<ChartBlockProps> = ({
  title,
  timeRanges,
  selectedTimeRange,
  onTimeRangeChange,
  children,
  className,
}) => {
  const classes = useStyles();
  const isMobile = useIsMobile();

  const timeRangeOptions: OptionType[] = React.useMemo(
    () =>
      timeRanges.map((range) => ({
        label: range,
        value: range,
      })),
    [timeRanges]
  );

  const handleSelectChange = (value: string | undefined) => {
    if (value) {
      onTimeRangeChange(value);
    }
  };

  return (
    <div className={`${classes.container} ${className || ""}`}>
      <h3 className={classes.title}>{title}</h3>

      {timeRanges.length > 0 && (
        <>
          {isMobile ? (
            <div className={classes.selectContainer}>
              <CustomSelect
                value={selectedTimeRange}
                onChange={handleSelectChange}
                placeholder="Select time range"
                options={timeRangeOptions}
              />
            </div>
          ) : (
            <div className={classes.segmentedContainer}>
              <Segmented
                options={timeRanges}
                value={selectedTimeRange}
                onChange={onTimeRangeChange}
                size="large"
              />
            </div>
          )}
        </>
      )}

      <div className={classes.chartContainer}>{children}</div>
    </div>
  );
};
