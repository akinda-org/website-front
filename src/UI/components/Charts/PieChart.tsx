import { createUseStyles } from "react-jss";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const useStyles = createUseStyles({
  chartContainer: {
    width: 300,
    height: 300,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
  },
  pieArea: {
    width: "100%",
    height: 180,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  legendArea: {
    width: "100%",
    height: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 0,
  },
});

interface PieChartComponentProps {
  legen?: boolean;
  data: Array<{
    name: string;
    value: number;
    color: string;
  }>;
}

export const PieChartComponent: React.FC<PieChartComponentProps> = ({
  data,
  legen = true,
}) => {
  const classes = useStyles();

  return (
    <div className={classes.chartContainer}>
      <div className={classes.pieArea}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value: number) => `${value}`}
              labelFormatter={(label: string) => `${label}`}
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
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      {legen && (
        <div className={classes.legendArea}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="middle"
                iconType="circle"
              />
              {/* Dummy Pie for Legend to work */}
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx={0}
                cy={0}
                outerRadius={0}
                fill="#8884d8"
              >
                {data.map((entry, index) => (
                  <Cell key={`legend-cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
