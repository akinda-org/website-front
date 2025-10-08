import React from "react";
import { createUseStyles } from "react-jss";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    padding: "20px 24px 24px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 20px 0",
  },
  chartContainer: {
    height: "300px",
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
  tooltipColor: {
    width: "12px",
    height: "12px",
    borderRadius: "2px",
  },
});

export interface LineChartData {
  [key: string]: string | number;
}

export interface LineChartSeries {
  dataKey: string;
  name: string;
  stroke: string;
  strokeWidth?: number;
  dot?: boolean;
  activeDot?: boolean | object;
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
  showYAxis?: boolean;
  formatTooltipValue?: (value: number, name: string) => string;
  formatYAxisTick?: (value: number) => string;
  margin?: {
    top?: number;
    right?: number;
    left?: number;
    bottom?: number;
  };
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

export const LineChart: React.FC<LineChartProps> = ({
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
          <RechartsLineChart data={data} margin={margin}>
            {showGrid && (
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            )}
            <XAxis
              dataKey={xAxisKey}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: Color.text.quaternary["500"] }}
            />
            {showYAxis && (
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: Color.text.quaternary["500"] }}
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
                wrapperStyle={{ paddingTop: "20px" }}
              />
            )}
            {series.map((lineSeries) => (
              <Line
                key={lineSeries.dataKey}
                type="monotone"
                dataKey={lineSeries.dataKey}
                name={lineSeries.name}
                stroke={lineSeries.stroke}
                strokeWidth={lineSeries.strokeWidth}
                dot={lineSeries.dot}
                activeDot={lineSeries.activeDot}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
