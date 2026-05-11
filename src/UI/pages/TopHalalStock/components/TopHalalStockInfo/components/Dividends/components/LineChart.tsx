import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  chartContainer: {
    width: "100%",
    height: "300px",
  },
  customTooltip: {
    backgroundColor: "var(--app-surface)",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    padding: "12px",
    boxShadow: "var(--app-card-shadow)",
    color: "var(--app-text-heading)",
  },
});

interface DividendLineChartProps {
  data: Array<{
    month: string;
    value: number;
  }>;
  height?: number;
}

export const DividendLineChart: React.FC<DividendLineChartProps> = ({
  data,
  height = 300,
}) => {
  const classes = useStyles();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={classes.customTooltip}>
          <p style={{ fontWeight: "600" }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ margin: "0", color: entry.color }}>
              {entry.name}: {entry.value ? `$${entry.value}` : "N/A"}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={classes.chartContainer} style={{ height: `${height}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--app-border-muted)"
          />
          <XAxis
            dataKey="month"
            stroke="var(--app-text-muted)"
            tick={{ fill: "var(--app-text-muted)" }}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--app-text-muted)"
            tick={{ fill: "var(--app-text-muted)" }}
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Main Line */}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#8B5CF6"
            strokeWidth={3}
            dot={false}
            connectNulls={false}
            name="Dividend"
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Export alias for compatibility
export const LineChart = DividendLineChart;
