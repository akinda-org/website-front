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
    width: 400,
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
              formatter={(value: number) => [`${value}%`, "Percentage"]}
              labelFormatter={(label: string) => label}
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e8e8e8",
                borderRadius: "4px",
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
                wrapperStyle={{ paddingTop: "20px" }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
