import React, { useState } from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Checkbox } from "antd";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import type { DashboardStats } from "../../../../../api/services/dashboard.type";
import styles from "./index.module.css";

interface VisitorsTrendChartProps {
  stats: DashboardStats;
}

// Mock data for the chart - replace with real data when available
const generateChartData = (totalUsers: number, activeUsers: number) => {
  const data = [];
  const baseTotal = totalUsers / 30;
  const baseAuthenticated = activeUsers / 30;
  const baseNotAuthenticated = (totalUsers - activeUsers) / 30;
  
  for (let i = 2; i <= 30; i += 2) {
    const total = baseTotal + (Math.random() - 0.5) * baseTotal * 0.3;
    const authenticated = baseAuthenticated + (Math.random() - 0.5) * baseAuthenticated * 0.3;
    const notAuthenticated = baseNotAuthenticated + (Math.random() - 0.5) * baseNotAuthenticated * 0.3;
    
    data.push({
      day: i,
      total: Math.max(0, total),
      authenticated: Math.max(0, authenticated),
      notAuthenticated: Math.max(0, notAuthenticated),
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

const CustomTooltip: React.FC<TooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.tooltip}>
        <div className={styles.tooltipContent}>
          {payload.map((entry, index) => (
            <p key={index} className={styles.tooltipText}>
              {entry.name} — {Math.round(entry.value).toLocaleString()}
            </p>
          ))}
          <p className={styles.tooltipDate}>Day {label}</p>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * VisitorsTrendChart component displays visitors trend with interactive legend
 */
export const VisitorsTrendChart: React.FC<VisitorsTrendChartProps> = ({ stats }) => {
  const [visibleLines, setVisibleLines] = useState({
    total: true,
    authenticated: true,
    notAuthenticated: true,
  });

  const chartData = generateChartData(
    parseInt(stats.userStats.totalUsers) || 0,
    parseInt(stats.userStats.activeUsers) || 0
  );

  const handleCheckboxChange = (lineKey: keyof typeof visibleLines) => (
    e: CheckboxChangeEvent
  ) => {
    setVisibleLines((prev) => ({
      ...prev,
      [lineKey]: e.target.checked,
    }));
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Visitors Trend</h3>

        <div className={styles.legend}>
          <div className={styles.legendItem} onClick={() => handleCheckboxChange("total")({ target: { checked: !visibleLines.total } } as CheckboxChangeEvent)}>
            <Checkbox
              className={styles.checkbox}
              checked={visibleLines.total}
              onChange={handleCheckboxChange("total")}
            />
            <div className={styles.dot} style={{ background: "#7F56D9" }} />
            <span className={styles.legendText}>Total</span>
          </div>

          <div className={styles.legendItem} onClick={() => handleCheckboxChange("authenticated")({ target: { checked: !visibleLines.authenticated } } as CheckboxChangeEvent)}>
            <Checkbox
              className={styles.checkbox}
              checked={visibleLines.authenticated}
              onChange={handleCheckboxChange("authenticated")}
            />
            <div className={styles.dot} style={{ background: "#16B364" }} />
            <span className={styles.legendText}>Authenticated</span>
          </div>

          <div className={styles.legendItem} onClick={() => handleCheckboxChange("notAuthenticated")({ target: { checked: !visibleLines.notAuthenticated } } as CheckboxChangeEvent)}>
            <Checkbox
              className={styles.checkbox}
              checked={visibleLines.notAuthenticated}
              onChange={handleCheckboxChange("notAuthenticated")}
            />
            <div className={styles.dot} style={{ background: "#F97066" }} />
            <span className={styles.legendText}>Not Authenticated</span>
          </div>
        </div>
      </div>

      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={320}>
          <RechartsLineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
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
                value: "Users",
                angle: -90,
                position: "insideLeft",
                style: { fill: "#535862", fontSize: 12, fontWeight: 500 },
              }}
              tickFormatter={(value) => value.toLocaleString()}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />

            {visibleLines.total && (
              <Line
                type="monotone"
                dataKey="total"
                name="Total"
                stroke="#7F56D9"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, fill: "#7F56D9" }}
              />
            )}

            {visibleLines.authenticated && (
              <Line
                type="monotone"
                dataKey="authenticated"
                name="Authenticated"
                stroke="#16B364"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, fill: "#16B364" }}
              />
            )}

            {visibleLines.notAuthenticated && (
              <Line
                type="monotone"
                dataKey="notAuthenticated"
                name="Not Authenticated"
                stroke="#F97066"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, fill: "#F97066" }}
              />
            )}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
