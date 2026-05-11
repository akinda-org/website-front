import React from "react";
import { createUseStyles } from "react-jss";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
    padding: "20px 24px 24px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: "0 0 20px 0",
  },
  chartContainer: {
    height: "300px",
    width: "100%",
  },
  customTooltip: {
    backgroundColor: "var(--app-surface)",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    padding: "12px",
    boxShadow: "var(--app-card-shadow)",
  },
  tooltipLabel: {
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--app-text-heading)",
    marginBottom: "8px",
  },
  tooltipItem: {
    fontSize: "12px",
    color: "var(--app-text-muted)",
    marginBottom: "4px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  tooltipColor: {
    width: "12px",
    height: "12px",
    borderRadius: "2px",
  },
});

export interface BarChartData {
  [key: string]: string | number;
}

export interface BarChartSeries {
  dataKey: string;
  name: string;
  fill: string;
  radius?: [number, number, number, number];
  barSize?: number;
}

export interface BarChartProps {
  title?: string;
  data: BarChartData[];
  series: BarChartSeries[];
  xAxisKey: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  showYAxis?: boolean;
  formatTooltipValue?: (value: number, name: string) => string;
  formatYAxisTick?: (value: number) => string;
  margin?: {
    top?: number;
    right?: number;
    left?: number;
    bottom?: number;
  };
  isGrouped?: boolean; // If true, bars are grouped side by side, if false they overlap
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  formatValue?: (value: number, name: string) => string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  formatValue = (value) => value.toString(),
}) => {
  const classes = useStyles();

  if (active && payload && payload.length) {
    return (
      <div className={classes.customTooltip}>
        <div className={classes.tooltipLabel}>{label}</div>
        {payload.map((entry, index) => (
          <div key={index} className={classes.tooltipItem}>
            <div
              className={classes.tooltipColor}
              style={{ backgroundColor: entry.color }}
            />
            <span>
              {entry.name}: {formatValue(entry.value, entry.dataKey)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export const BarChart: React.FC<BarChartProps> = ({
  title,
  data,
  series,
  xAxisKey,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  showYAxis = true,
  formatTooltipValue,
  formatYAxisTick,
  margin = {
    top: 20,
    right: 30,
    left: 20,
    bottom: 5,
  },
}) => {
  const classes = useStyles();

  return (
    <div className={title ? classes.container : undefined}>
      {title && <h3 className={classes.title}>{title}</h3>}

      <div className={classes.chartContainer} style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} margin={margin}>
            {showGrid && (
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--app-border-muted)"
              />
            )}
            <XAxis
              dataKey={xAxisKey}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--app-text-muted)" }}
            />
            {showYAxis && (
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "var(--app-text-muted)" }}
                tickFormatter={formatYAxisTick}
              />
            )}
            {showTooltip && (
              <Tooltip
                content={<CustomTooltip formatValue={formatTooltipValue} />}
              />
            )}
            {showLegend && (
              <Legend
                align="center"
                iconType="circle"
                wrapperStyle={{
                  paddingTop: "20px",
                  color: "var(--app-text-heading)",
                }}
              />
            )}
            {series.map((barSeries) => (
              <Bar
                key={barSeries.dataKey}
                dataKey={barSeries.dataKey}
                name={barSeries.name}
                fill={barSeries.fill}
                radius={barSeries.radius}
                barSize={barSeries.barSize}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
