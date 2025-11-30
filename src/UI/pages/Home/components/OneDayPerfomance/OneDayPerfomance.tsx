import React, { useMemo } from "react";
import { createUseStyles } from "react-jss";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import { Color } from "../../../../../assets/colors";
import { useHistoricalSectorPerformance } from "../../../../../api/services/financial-integration.hooks";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    padding: "20px 24px 24px 24px",
    marginTop: "32px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 20px 0",
  },
  chartContainer: {
    height: "400px",
    width: "100%",
  },
  customTooltip: {
    backgroundColor: "white",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: "8px",
    padding: "12px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
  },
  tooltipLabel: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#181d27",
    marginBottom: "8px",
  },
  tooltipItem: {
    fontSize: "12px",
    color: Color.text.quaternary["500"],
    marginBottom: "4px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  tooltipValue: {
    fontWeight: 600,
  },
  loadingContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "400px",
    color: Color.text.quaternary["500"],
    fontSize: "14px",
  },
  errorContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "400px",
    color: "#d92d20",
    fontSize: "14px",
  },
  emptyContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "400px",
    color: Color.text.quaternary["500"],
    fontSize: "14px",
  },
});

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  const classes = useStyles();

  if (active && payload && payload.length) {
    const value = payload[0].value as number;
    const isPositive = value >= 0;
    const formattedValue = `${isPositive ? "+" : ""}${value.toFixed(2)}%`;

    return (
      <div className={classes.customTooltip}>
        <div className={classes.tooltipLabel}>{label}</div>
        <div className={classes.tooltipItem}>
          <span
            className={classes.tooltipValue}
            style={{ color: isPositive ? "#079455" : "#d92d20" }}
          >
            {formattedValue}
          </span>
        </div>
      </div>
    );
  }

  return null;
};

export const OneDayPerfomance: React.FC = () => {
  const classes = useStyles();

  // Calculate date range for last 7 days (default)
  const { from, to } = useMemo(() => {
    const today = new Date();
    const toDate = new Date(today);
    toDate.setHours(23, 59, 59, 999);

    const fromDate = new Date(today);
    fromDate.setDate(today.getDate() - 7);
    fromDate.setHours(0, 0, 0, 0);

    return {
      from: fromDate.toISOString().split("T")[0],
      to: toDate.toISOString().split("T")[0],
    };
  }, []);

  const { data, isLoading, error } = useHistoricalSectorPerformance(
    { from, to },
    {
      refetchOnWindowFocus: false,
    }
  );

  // Allowed sectors to display
  const allowedSectors = [
    "Utilities",
    "Basic Materials",
    "Energy",
    "Financial",
    "Real Estate",
  ];

  // Transform API data to chart format
  const chartData = useMemo(() => {
    if (!data?.data?.sectors || data.data.sectors.length === 0) {
      return [];
    }

    return data.data.sectors
      .filter((sector) => allowedSectors.includes(sector.sector))
      .map((sector) => ({
        sector: sector.sector,
        value: sector.averageChange,
      }))
      .sort((a, b) => b.value - a.value); // Sort by value descending
  }, [data]);

  if (error) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>One Day Performance</h3>
        <div className={classes.errorContainer}>
          Error loading sector performance: {error.message}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>One Day Performance</h3>
        <div className={classes.loadingContainer}>
          Loading sector performance...
        </div>
      </div>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>One Day Performance</h3>
        <div className={classes.emptyContainer}>
          No sector performance data available
        </div>
      </div>
    );
  }

  // Calculate domain for X-axis (from -10% to 50% or based on data)
  const minValue = Math.min(-10, ...chartData.map((d) => d.value));
  const maxValue = Math.max(50, ...chartData.map((d) => d.value));

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>One Day Performance</h3>
      <div className={classes.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal />
            <XAxis
              type="number"
              domain={[minValue, maxValue]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: Color.text.quaternary["500"] }}
              tickFormatter={(value) => `${value}%`}
            />
            <YAxis
              type="category"
              dataKey="sector"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#535862",
                fontWeight: 400,
                fontFamily: "Inter",
                textAnchor: "end",
              }}
              width={90}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={32}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.value >= 0 ? "#079455" : "#d92d20"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
