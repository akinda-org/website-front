import { useState } from "react";
import { Card, Typography, Segmented } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { createUseStyles } from "react-jss";

const { Title, Text } = Typography;

// Mock data for the chart
const chartData = [
  { name: "Jan", value: 100 },
  { name: "Feb", value: 120 },
  { name: "Mar", value: 130 },
  { name: "Apr", value: 150 },
  { name: "May", value: 170 },
  { name: "Jun", value: 190 },
  { name: "Jul", value: 220 },
  { name: "Aug", value: 250 },
  { name: "Sep", value: 280 },
  { name: "Oct", value: 300 },
  { name: "Nov", value: 320 },
  { name: "Dec", value: 350 },
];

const timeRanges = [
  { label: "12 months", value: "12m" },
  { label: "30 days", value: "30d" },
  { label: "7 days", value: "7d" },
  { label: "24 hours", value: "24h" },
];

const useStyles = createUseStyles({
  container: {
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    padding: "20px",
    minWidth: "320px",
    // height: "432px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    boxSizing: "border-box", // Добавляем box-sizing
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  titleRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "24px",
    fontWeight: 600,
    lineHeight: "32px",
    color: "#181d27",
    margin: 0,
    flex: 1,
    minWidth: "fit-content",
  },
  badge: {
    background: "#ffffff",
    border: "1px solid #d5d7da",
    borderRadius: "6px",
    padding: "2px 6px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    whiteSpace: "nowrap",
  },
  badgeText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    color: "#414651",
  },
  flagIcon: {
    width: "16px",
    height: "16px",
    background: "#3b82f6",
    borderRadius: "2px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "10px",
    fontWeight: 600,
  },
  tabsContainer: {
    display: "flex",
    gap: "12px",
    marginBottom: 20,
  },
  chartContainer: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    height: "300px", // Добавляем фиксированную высоту
  },
  chartWrapper: {
    width: "100%",
    height: "100%",
    minHeight: "300px", // Минимальная высота для графика
  },
  customSegmented: {
    "& .ant-segmented": {
      background: "#fafafa",
      border: "1px solid #e9eaeb",
      borderRadius: "8px",
      padding: "2px",
    },
    "& .ant-segmented-item": {
      borderRadius: "6px",
      border: "none",
      background: "transparent",
      color: "#717680",
      fontWeight: 600,
      fontSize: "14px",
      lineHeight: "20px",
      fontFamily: "Inter, sans-serif",
      "&:hover": {
        color: "#414651",
      },
    },
    "& .ant-segmented-item-selected": {
      background: "#ffffff",
      border: "1px solid #d5d7da",
      color: "#414651",
    },
  },
});

export const AmazonCharts = () => {
  const classes = useStyles();
  const [activeRange, setActiveRange] = useState("12m");

  const handleRangeChange = (value: string) => {
    setActiveRange(value);
  };

  // Отладочная информация
  console.log("Chart data:", chartData);
  console.log("Active range:", activeRange);

  return (
    <Card className={classes.container} bordered={false}>
      <div className={classes.header}>
        <div className={classes.titleRow}>
          <Title level={2} className={classes.title}>
            Amazon Chart
          </Title>
          <div className={classes.badge}>
            <div className={classes.flagIcon}>US</div>
            <Text className={classes.badgeText}>United States</Text>
          </div>
          <div className={classes.badge}>
            <Text className={classes.badgeText}>Consumer Discretionary</Text>
          </div>
          <div className={classes.badge}>
            <Text className={classes.badgeText}>Mega Cap</Text>
          </div>
        </div>

        <div className={classes.tabsContainer}>
          <Segmented
            options={timeRanges}
            value={activeRange}
            onChange={handleRangeChange}
            className={classes.customSegmented}
          />
        </div>
      </div>

      <div className={classes.chartContainer}>
        <div className={classes.chartWrapper}>
          {chartData && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={"100%"}>
              <LineChart
                data={chartData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid stroke="#f5f5f5" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#535862",
                    fontSize: 12,
                    fontFamily: "Inter, sans-serif",
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#535862",
                    fontSize: 12,
                    fontFamily: "Inter, sans-serif",
                  }}
                />
                <Tooltip
                  cursor={{ stroke: "#E9D5FF", strokeWidth: 2 }}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #eee",
                    borderRadius: 8,
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    fontFamily: "Inter, sans-serif",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5, stroke: "#8B5CF6", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "#999",
                fontSize: "14px",
              }}
            >
              Нет данных для отображения
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
