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

const useStyles = createUseStyles({
  chartContainer: {
    width: (props: { isMobile: boolean }) => (props.isMobile ? 200 : 400),
    height: 300,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
  },
  pieArea: {
    width: "100%",
    height: 280,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
});

interface PieChartComponentProps {
  legen?: boolean;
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
  tooltipFormatter = (value: number, name: string) => [`${value}`, name],
}) => {
  const isMobile = useIsMobile();
  const classes = useStyles({ isMobile });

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
              innerRadius={40}
              outerRadius={80}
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
