import React from "react";
import { createUseStyles } from "react-jss";
import { Area, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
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
  },
  header: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    width: "100%",
  },
  title: {
    flex: 1,
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
    fontFamily: "Inter, sans-serif",
  },
  changeContainer: {
    display: "flex",
    gap: "4px",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: "16px",
    height: "16px",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  positivePercentage: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#079455",
    fontFamily: "Inter, sans-serif",
    whiteSpace: "nowrap",
  },
  negativePercentage: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#d92d20",
    fontFamily: "Inter, sans-serif",
    whiteSpace: "nowrap",
  },
  chartContainer: {
    height: "40px",
    width: "100%",
    position: "relative",
    flex: 1,
    minHeight: 0,
  },
});

// Trend Up Icon (green arrow pointing up)
const TrendUpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M8 12V4M8 4L4 8M8 4L12 8"
      stroke="#17b26a"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Trend Down Icon (red arrow pointing down)
const TrendDownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M8 4V12M8 12L4 8M8 12L12 8"
      stroke="#f04438"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const StockCard: React.FC<StockCardProps> = ({
  title,
  percentage,
  data,
  isPositive,
}) => {
  const classes = useStyles();

  const strokeColor = isPositive ? "#17b26a" : "#f04438";
  const percentageClass = isPositive
    ? classes.positivePercentage
    : classes.negativePercentage;

  // Format percentage with sign
  const formattedPercentage = isPositive
    ? `${percentage.toFixed(2)}%`
    : `-${percentage.toFixed(2)}%`;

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

      <div className={classes.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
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
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StockCard;
