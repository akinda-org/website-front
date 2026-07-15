import { createUseStyles } from "react-jss";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { useIsMobile } from "../../../hooks/useIsMobile";

type ChartSizeProps = { isMobile: boolean; compact: boolean };

const useStyles = createUseStyles({
  chartContainer: {
    width: (props: ChartSizeProps) => {
      if (props.compact) return 180;
      return props.isMobile ? 200 : 400;
    },
    height: (props: ChartSizeProps) => (props.compact ? 200 : 300),
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
  },
  pieArea: {
    width: "100%",
    height: (props: ChartSizeProps) => (props.compact ? 180 : 280),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
});

interface PieChartComponentProps {
  legen?: boolean;
  /** Smaller chart for dense layouts (e.g. summary SWOT card). */
  size?: "default" | "compact";
  data: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  tooltipFormatter?: (value: number, name: string) => [string, string];
}

/**
 * PieChartComponent for displaying pie chart with adaptive width for mobile.
 *
 * @param data - Chart data with name, value, and color.
 * @param legen - Show legend or not.
 * @param tooltipFormatter - Custom formatter for tooltip values. Default: (value: number) => [`${value}%`, "Percentage"]
 */
export const PieChartComponent: React.FC<PieChartComponentProps> = ({
  data,
  legen = true,
  size = "default",
  tooltipFormatter = (value: number, name: string) => [`${value}`, name],
}) => {
  const isMobile = useIsMobile();
  const compact = size === "compact";
  const classes = useStyles({ isMobile, compact });
  const innerRadius = compact ? 30 : 40;
  const outerRadius = compact ? 62 : 80;

  return (
    <div className={classes.chartContainer}>
      <div className={classes.pieArea}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={tooltipFormatter}
              labelFormatter={(label: string) => label}
              contentStyle={{
                backgroundColor: "var(--app-surface)",
                border: "1px solid var(--app-border)",
                borderRadius: "4px",
                color: "var(--app-text-heading)",
              }}
            />
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              label={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            {legen && (
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{
                  paddingTop: "20px",
                  color: "var(--app-text-heading)",
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
