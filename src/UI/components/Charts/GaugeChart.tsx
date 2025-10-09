import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  gaugeContainer: {
    width: "200px",
    height: "120px",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  gaugeText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center",
    zIndex: 10,
  },
  consensusLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#1F2937",
    margin: "0 0 4px 0",
  },
  consensusNumber: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1F2937",
    margin: "0",
  },
  consensusText: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#10B981",
    margin: "8px 0 0 0",
  },
});

interface GaugeChartProps {
  value: number; // Value between 0-100
  label: string;
  number: string;
  color?: string;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  label,
  number,
  color = "#10B981",
}) => {
  const classes = useStyles();

  // Create gauge data - value represents the filled portion
  const data = [
    { name: "filled", value: value, fill: color },
    { name: "empty", value: 100 - value, fill: "#F3F4F6" },
  ];

  return (
    <div className={classes.gaugeContainer}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={60}
            outerRadius={80}
            paddingAngle={0}
            dataKey="value"
          >
            <Cell key="cell-0" fill={color} />
            <Cell key="cell-1" fill="#F3F4F6" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className={classes.gaugeText}>
        <div className={classes.consensusLabel}>{label}</div>
        <div className={classes.consensusNumber}>{number}</div>
      </div>

      <div className={classes.consensusText} style={{ color }}>
        {label}
      </div>
    </div>
  );
};
