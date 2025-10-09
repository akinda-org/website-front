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
    height: "400px",
    padding: "20px",
  },
  customTooltip: {
    backgroundColor: "white",
    border: "1px solid #E5E7EB",
    borderRadius: "8px",
    padding: "12px",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  },
});

interface ForecastLineChartProps {
  data: Array<{
    date: string;
    historical?: number;
    high?: number;
    average?: number;
    low?: number;
  }>;
  height?: number;
}

export const ForecastLineChart: React.FC<ForecastLineChartProps> = ({
  data,
  height = 400,
}) => {
  const classes = useStyles();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={classes.customTooltip}>
          <p style={{ margin: "0 0 8px 0", fontWeight: "600" }}>{label}</p>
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
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey="date"
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            domain={[150, 400]}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Historical Line */}
          <Line
            type="monotone"
            dataKey="historical"
            stroke="#8B5CF6"
            strokeWidth={3}
            dot={{ fill: "#8B5CF6", strokeWidth: 2, r: 4 }}
            connectNulls={false}
            name="Historical"
          />

          {/* High Forecast Line */}
          <Line
            type="monotone"
            dataKey="high"
            stroke="#10B981"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
            connectNulls={false}
            name="High"
          />

          {/* Average Forecast Line */}
          <Line
            type="monotone"
            dataKey="average"
            stroke="#1F2937"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ fill: "#1F2937", strokeWidth: 2, r: 4 }}
            connectNulls={false}
            name="Average"
          />

          {/* Low Forecast Line */}
          <Line
            type="monotone"
            dataKey="low"
            stroke="#EF4444"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ fill: "#EF4444", strokeWidth: 2, r: 4 }}
            connectNulls={false}
            name="Low"
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Export alias for compatibility
export const LineChart = ForecastLineChart;
