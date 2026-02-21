import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Bar,
  ComposedChart,
} from "recharts";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface RevenueTrendChartProps {
  stats: DashboardStats;
}

// Mock data for the chart - replace with real data when available
const generateChartData = (totalRevenue: number) => {
  const data = [];
  const baseRevenue = totalRevenue / 30; // Divide by 30 days
  for (let i = 2; i <= 30; i += 2) {
    data.push({
      day: i,
      revenue: baseRevenue + (Math.random() - 0.5) * baseRevenue * 0.3,
    });
  }
  return data;
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    color: string;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<TooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.tooltip}>
        <div className={styles.tooltipContent}>
          <p className={styles.tooltipText}>
            $ {Math.round(payload[0].value).toLocaleString()}
          </p>
          <p className={styles.tooltipDate}>Day {label}</p>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * RevenueTrendChart component displays revenue trend with line chart
 */
export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({ stats }) => {
  const chartData = generateChartData(stats.revenueStats.totalRevenue);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Revenue Trend</h3>
      </div>

      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7F56D9" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#7F56D9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="0" stroke="#E9EAEB" vertical={false} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#535862", fontSize: 12 }}
              label={{
                value: "Day of Period",
                position: "insideBottom",
                offset: -5,
                style: { fill: "#535862", fontSize: 12, fontWeight: 500 },
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#535862", fontSize: 12 }}
              label={{
                value: "Amount",
                angle: -90,
                position: "insideLeft",
                style: { fill: "#535862", fontSize: 12, fontWeight: 500 },
              }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="revenue"
              fill="url(#colorRevenue)"
              opacity={0.3}
              radius={[4, 4, 0, 0]}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#7F56D9"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: "#7F56D9" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

