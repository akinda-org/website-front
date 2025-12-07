import React from "react";
import { createUseStyles } from "react-jss";
import { Color } from "../../../assets/colors";

interface StockData {
  name: string;
  value: number;
}

interface StockCardProps {
  title: string;
  percentage: number;
  data: StockData[];
  isPositive: boolean;
  price: number;
}

const useStyles = createUseStyles({
  stockCard: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    minHeight: 0,
    "@media (max-width: 600px)": {
      padding: "12px",
      gap: "12px",
      borderRadius: "8px",
    },
    "@media (max-width: 480px)": {
      padding: "8px",
      gap: "8px",
      borderRadius: "6px",
    },
  },
  header: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    width: "100%",
    "@media (max-width: 600px)": {
      gap: "8px",
    },
    "@media (max-width: 480px)": {
      gap: "6px",
    },
  },
  title: {
    flex: 1,
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
    fontFamily: "Inter, sans-serif",
    "@media (max-width: 600px)": {
      fontSize: "14px",
      lineHeight: "20px",
    },
    "@media (max-width: 480px)": {
      fontSize: "12px",
      lineHeight: "16px",
    },
  },
  changeContainer: {
    display: "flex",
    gap: "4px",
    alignItems: "center",
    justifyContent: "center",
    "@media (max-width: 480px)": {
      gap: "2px",
    },
  },
  icon: {
    width: "16px",
    height: "16px",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    "@media (max-width: 600px)": {
      width: "14px",
      height: "14px",
      "& svg": {
        width: "14px",
        height: "14px",
      },
    },
    "@media (max-width: 480px)": {
      width: "12px",
      height: "12px",
      "& svg": {
        width: "12px",
        height: "12px",
      },
    },
  },
  positivePercentage: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#079455",
    fontFamily: "Inter, sans-serif",
    whiteSpace: "nowrap",
    "@media (max-width: 600px)": {
      fontSize: "12px",
      lineHeight: "16px",
    },
    "@media (max-width: 480px)": {
      fontSize: "11px",
      lineHeight: "14px",
    },
  },
  negativePercentage: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#d92d20",
    fontFamily: "Inter, sans-serif",
    whiteSpace: "nowrap",
    "@media (max-width: 600px)": {
      fontSize: "12px",
      lineHeight: "16px",
    },
    "@media (max-width: 480px)": {
      fontSize: "11px",
      lineHeight: "14px",
    },
  },
  chartContainer: {
    height: "40px",
    width: "100%",
    position: "relative",
    flex: 1,
    minHeight: 0,
    "@media (max-width: 600px)": {
      height: "30px",
    },
    "@media (max-width: 480px)": {
      height: "24px",
    },
  },
});

// Trend Up Icon (green arrow pointing up)
const TrendUpIcon: React.FC<{ className?: string }> = ({}) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.6668 4.66699L9.42108 9.91275C9.15707 10.1768 9.02506 10.3088 8.87284 10.3582C8.73895 10.4017 8.59471 10.4017 8.46082 10.3582C8.3086 10.3088 8.17659 10.1768 7.91258 9.91275L6.08774 8.08791C5.82373 7.82389 5.69173 7.69189 5.53951 7.64243C5.40561 7.59893 5.26138 7.59893 5.12748 7.64243C4.97527 7.69189 4.84326 7.8239 4.57925 8.08791L1.3335 11.3337M14.6668 4.66699H10.0002M14.6668 4.66699V9.33366"
      stroke="#17B26A"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Trend Down Icon (red arrow pointing down)
const TrendDownIcon: React.FC<{ className?: string }> = ({}) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.6668 11.3337L9.42108 6.08791C9.15707 5.82389 9.02506 5.69189 8.87284 5.64243C8.73895 5.59893 8.59471 5.59893 8.46082 5.64243C8.3086 5.69189 8.17659 5.82389 7.91258 6.08791L6.08774 7.91275C5.82373 8.17676 5.69173 8.30876 5.53951 8.35822C5.40561 8.40173 5.26138 8.40173 5.12748 8.35822C4.97527 8.30876 4.84326 8.17676 4.57925 7.91275L1.3335 4.66699M14.6668 11.3337H10.0002M14.6668 11.3337V6.66699"
      stroke="#F04438"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const StockCard: React.FC<StockCardProps> = ({
  title,
  percentage,
  isPositive,
  price,
}) => {
  const classes = useStyles();

  const percentageClass = isPositive
    ? classes.positivePercentage
    : classes.negativePercentage;

  // Format percentage with sign
  const formattedPercentage = isPositive
    ? `${percentage?.toFixed(2)}%`
    : `-${percentage?.toFixed(2)}%`;

  return (
    <div className={classes.stockCard}>
      <div className={classes.header}>
        <h3 className={classes.title}>{title}</h3>
        <div className={classes.changeContainer}>
          <div className={classes.icon}>
            {isPositive ? <TrendUpIcon /> : <TrendDownIcon />}
          </div>
          <span className={percentageClass}>{formattedPercentage}</span>
        </div>
      </div>

      <div className={classes.title}>
        {price}
        {/* <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <defs>
              <linearGradient
                id={`gradient-${isPositive ? "positive" : "negative"}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.2} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="name" hide />
            <YAxis
              hide
              domain={["dataMin", "dataMax"]}
              allowDataOverflow={false}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={1.5}
              fill={`url(#gradient-${isPositive ? "positive" : "negative"})`}
              dot={false}
              activeDot={{
                r: 3.75,
                stroke: strokeColor,
                strokeWidth: 1.429,
                fill: "#ffffff",
                style: {
                  filter: "drop-shadow(0 0 0 rgba(0, 0, 0, 0))",
                },
              }}
            />
          </LineChart>
        </ResponsiveContainer> */}
      </div>
    </div>
  );
};

export default StockCard;
