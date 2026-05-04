import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { LegendProps, LineProps, XAxisProps, YAxisProps } from "recharts";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
    padding: "20px 24px 24px 24px",
  },
  embeddedRoot: {
    backgroundColor: "transparent",
    border: "none",
    borderRadius: 0,
    padding: 0,
    overflow: "visible",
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
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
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
  tooltipDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
  },
});

export interface LineChartData {
  [key: string]: string | number | null | undefined;
}

export interface LineChartSeries {
  dataKey: string;
  name: string;
  stroke: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  type?: LineProps["type"];
  dot?: LineProps["dot"];
  activeDot?: LineProps["activeDot"];
  connectNulls?: boolean;
  isAnimationActive?: boolean;
}

export interface LineChartProps {
  title?: string;
  data: LineChartData[];
  series: LineChartSeries[];
  xAxisKey: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  tooltipFormatter?: (
    value: string | number,
    name: string,
    dataKey: string
  ) => string;
  tooltipLabelFormatter?: (label: string) => string;
  margin?: {
    top?: number;
    right?: number;
    left?: number;
    bottom?: number;
  };
  xAxisProps?: Partial<XAxisProps>;
  yAxisProps?: Partial<YAxisProps>;
  legendProps?: Partial<LegendProps>;
  /** Omit card chrome; use inside an already-styled panel (e.g. stock forecast). */
  embedded?: boolean;
}

interface TooltipEntry {
  color?: string;
  dataKey?: string;
  name?: string;
  value?: string | number | null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  formatter?: LineChartProps["tooltipFormatter"];
  labelFormatter?: LineChartProps["tooltipLabelFormatter"];
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  formatter,
  labelFormatter,
}) => {
  const classes = useStyles();

  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const formattedLabel =
    label && labelFormatter ? labelFormatter(String(label)) : label;

  return (
    <div className={classes.customTooltip}>
      <div className={classes.tooltipLabel}>{formattedLabel}</div>
      {payload.map((entry, index) => {
        if (!entry || entry.value === undefined || entry.value === null) {
          return null;
        }

        const rawValue = entry.value as string | number;
        const formattedValue = formatter
          ? formatter(
              rawValue,
              entry.name ? String(entry.name) : "",
              entry.dataKey ?? ""
            )
          : rawValue;

        return (
          <div
            key={entry.dataKey ?? `${index}`}
            className={classes.tooltipItem}
          >
            <div
              className={classes.tooltipDot}
              style={{ backgroundColor: entry.color }}
            />
            <span>
              {entry.name ?? entry.dataKey}: {formattedValue}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const LineChart: React.FC<LineChartProps> = ({
  title,
  data,
  series,
  xAxisKey,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  tooltipFormatter,
  tooltipLabelFormatter,
  margin = {
    top: 20,
    right: 30,
    left: -10,
    bottom: 5,
  },
  xAxisProps,
  yAxisProps,
  legendProps,
  embedded = false,
}) => {
  const classes = useStyles();
  const tickStyle = { fontSize: 12, fill: "var(--app-text-muted)" };

  return (
    <div className={embedded ? classes.embeddedRoot : classes.container}>
      {title && <h3 className={classes.title}>{title}</h3>}

      <div className={classes.chartContainer} style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={data} margin={margin}>
            {showGrid && (
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--app-border)"
              />
            )}
            <XAxis
              dataKey={xAxisKey}
              axisLine={false}
              tickLine={false}
              tick={tickStyle}
              {...xAxisProps}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={tickStyle}
              {...yAxisProps}
            />
            {showTooltip && (
              <Tooltip
                content={
                  <CustomTooltip
                    formatter={tooltipFormatter}
                    labelFormatter={tooltipLabelFormatter}
                  />
                }
              />
            )}
            {showLegend && (
              <Legend
                {...legendProps}
                wrapperStyle={{
                  color: "var(--app-text-muted)",
                  ...legendProps?.wrapperStyle,
                }}
              />
            )}
            {series.map((lineSeries) => (
              <Line
                key={lineSeries.dataKey}
                type={lineSeries.type ?? "monotone"}
                dataKey={lineSeries.dataKey}
                name={lineSeries.name}
                stroke={lineSeries.stroke}
                strokeWidth={lineSeries.strokeWidth ?? 2}
                strokeDasharray={lineSeries.strokeDasharray}
                dot={lineSeries.dot ?? { r: 0 }}
                activeDot={lineSeries.activeDot ?? { r: 4 }}
                connectNulls={lineSeries.connectNulls ?? true}
                isAnimationActive={lineSeries.isAnimationActive ?? true}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export interface ForecastLineChartData extends LineChartData {
  date: string;
  historical?: number;
  high?: number;
  average?: number;
  low?: number;
}

export interface ForecastLineChartProps {
  data: ForecastLineChartData[];
  height?: number;
}

export const ForecastLineChart: React.FC<ForecastLineChartProps> = ({
  data,
  height = 400,
}) => {
  const series: LineChartSeries[] = [
    {
      dataKey: "historical",
      name: "Historical",
      stroke: "#8B5CF6",
      strokeWidth: 3,
      dot: { fill: "#8B5CF6", strokeWidth: 2, r: 4 },
      connectNulls: false,
    },
    {
      dataKey: "high",
      name: "High",
      stroke: "#10B981",
      strokeDasharray: "5 5",
      dot: { fill: "#10B981", strokeWidth: 2, r: 4 },
      connectNulls: false,
    },
    {
      dataKey: "average",
      name: "Average",
      stroke: "#1F2937",
      strokeDasharray: "5 5",
      dot: { fill: "#1F2937", strokeWidth: 2, r: 4 },
      connectNulls: false,
    },
    {
      dataKey: "low",
      name: "Low",
      stroke: "#EF4444",
      strokeDasharray: "5 5",
      dot: { fill: "#EF4444", strokeWidth: 2, r: 4 },
      connectNulls: false,
    },
  ];

  return (
    <LineChart
      data={data}
      series={series}
      xAxisKey="date"
      height={height}
      tooltipFormatter={(value) =>
        typeof value === "number" ? `$${value}` : "N/A"
      }
      tooltipLabelFormatter={(label) => label}
      yAxisProps={{
        domain: ["auto", "auto"],
        tickFormatter: (value: number) => `$${value}`,
      }}
      legendProps={{
        align: "center",
        verticalAlign: "bottom",
        wrapperStyle: { paddingTop: 20 },
      }}
    />
  );
};
