import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ComposedChart,
} from "recharts";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface PortfoliosTrendChartsProps {
  stats: DashboardStats;
}

// Mock data for the line chart - replace with real data when available
const generateLineChartData = (totalUsers: number) => {
  const data = [];
  const baseUsers = totalUsers / 30;
  for (let i = 2; i <= 30; i += 2) {
    data.push({
      day: i,
      users: Math.max(0, baseUsers + (Math.random() - 0.5) * baseUsers * 0.3),
    });
  }
  return data;
};

// Mock data for the bar chart
const generateBarChartData = (integratedUsers: number, totalUsers: number) => {
  const data = [];
  const manualUsers = totalUsers - integratedUsers;
  const baseIntegrated = integratedUsers / 30;
  const baseManual = manualUsers / 30;
  
  for (let i = 2; i <= 30; i += 2) {
    data.push({
      day: i,
      integrated: Math.max(0, baseIntegrated + (Math.random() - 0.5) * baseIntegrated * 0.5),
      manual: Math.max(0, baseManual + (Math.random() - 0.5) * baseManual * 0.5),
    });
  }
  return data;
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

const LineChartTooltip: React.FC<TooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.tooltip}>
        <div className={styles.tooltipContent}>
          <p className={styles.tooltipText}>
            {Math.round(payload[0].value).toLocaleString()} users
          </p>
          <p className={styles.tooltipDate}>Day {label}</p>
        </div>
      </div>
    );
  }
  return null;
};

const BarChartTooltip: React.FC<TooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.tooltip}>
        <div className={styles.tooltipContent}>
          <p className={styles.tooltipText}>
            Integrated: {Math.round(payload[1]?.value || 0).toLocaleString()}
            <br />
            Manual: {Math.round(payload[0]?.value || 0).toLocaleString()}
          </p>
          <p className={styles.tooltipDate}>Day {label}</p>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * PortfoliosTrendCharts component displays two charts side by side
 */
export const PortfoliosTrendCharts: React.FC<PortfoliosTrendChartsProps> = ({ stats }) => {
  const lineChartData = generateLineChartData(
    parseInt(stats.portfolioStats.totalUsersWithPortfolios) || 0
  );
  const barChartData = generateBarChartData(
    parseInt(stats.portfolioStats.usersWithBrokerIntegration) || 0,
    parseInt(stats.portfolioStats.totalUsersWithPortfolios) || 0
  );

  return (
    <div className={styles.chartsGrid}>
      {/* Line Chart - Users with Portfolios Trend */}
      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.title}>Users with Portfolios Trend</h3>
        </div>

        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart
              data={lineChartData}
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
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
                  value: "Users",
                  angle: -90,
                  position: "insideLeft",
                  style: { fill: "#535862", fontSize: 12, fontWeight: 500 },
                }}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip content={<LineChartTooltip />} />
              <Bar
                dataKey="users"
                fill="url(#colorUsers)"
                opacity={0.3}
                radius={[4, 4, 0, 0]}
              />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#7F56D9"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, fill: "#7F56D9" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart - Integrated vs Manual */}
      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.title}>Integrated vs Manual</h3>
          <div className={styles.legend}>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: "#D5D7DA" }} />
              <span className={styles.legendText}>Manual</span>
            </div>
            <div className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: "#7F56D9" }} />
              <span className={styles.legendText}>Integrated</span>
            </div>
          </div>
        </div>

        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={barChartData}
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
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
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip content={<BarChartTooltip />} />
              <Bar dataKey="manual" stackId="a" fill="#D5D7DA" radius={[0, 0, 0, 0]} />
              <Bar dataKey="integrated" stackId="a" fill="#7F56D9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

