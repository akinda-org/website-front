import { Typography, Segmented } from "antd";
import { createUseStyles } from "react-jss";
import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const { Text } = Typography;

// Интерфейс для SWOT данных
interface SwotItem {
  category: "strengths" | "weaknesses" | "opportunities" | "threats";
  title: string;
  items: string[];
  percentage: number;
}

// Цвета для категорий SWOT
const COLORS = {
  strengths: "#16b364",
  weaknesses: "#f79009",
  opportunities: "#2e90fa",
  threats: "#f04438",
};

// Данные для круговой диаграммы
const pieData = [
  { name: "Strength", value: 35, color: COLORS.strengths },
  { name: "Weakness", value: 25, color: COLORS.weaknesses },
  { name: "Opportunity", value: 25, color: COLORS.opportunities },
  { name: "Threats", value: 15, color: COLORS.threats },
];

// Данные для SWOT анализа
const swotData: SwotItem[] = [
  {
    category: "strengths",
    title: "Strengths",
    percentage: 35,
    items: [
      "25% subscriber growth in Q1",
      "3.2% customer churn (industry average: 4–6%)",
      "Strong brand recognition and market presence",
      "Diversified product portfolio",
      "Robust financial performance",
    ],
  },
  {
    category: "weaknesses",
    title: "Weaknesses",
    percentage: 25,
    items: [
      "High debt-to-equity ratio",
      "Limited international presence",
      "Dependency on key suppliers",
      "Aging infrastructure",
      "Regulatory compliance costs",
    ],
  },
  {
    category: "opportunities",
    title: "Opportunities",
    percentage: 25,
    items: [
      "Emerging market expansion",
      "Digital transformation initiatives",
      "Strategic partnerships",
      "New product development",
      "Sustainability initiatives",
    ],
  },
  {
    category: "threats",
    title: "Threats",
    percentage: 15,
    items: [
      "Intense market competition",
      "Economic uncertainty",
      "Regulatory changes",
      "Technology disruption",
      "Supply chain vulnerabilities",
    ],
  },
];

// Стили для SWOT таблицы
const useStyles = createUseStyles({
  container: {
    background: "#fdfdfd",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "#ffffff",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  chartSection: {
    background: "#ffffff",
    padding: "24px",
    display: "flex",
    gap: "16px",
    alignItems: "center",
  },
  pieChart: {
    width: "160px",
    height: "160px",
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  legendItem: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  legendDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  legendText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
  segmentSection: {
    background: "#ffffff",
    padding: "16px 24px",
  },
  segment: {
    background: "#fafafa",
    border: "1px solid #e9eaeb",
    borderRadius: "8px",
    padding: "2px",
    "& .ant-segmented-item": {
      borderRadius: "6px",
      "&.ant-segmented-item-selected": {
        background: "#ffffff",
        border: "1px solid #d5d7da",
      },
    },
  },
  tableSection: {
    background: "#ffffff",
    borderTop: "1px solid #e9eaeb",
    borderRadius: "0 0 12px 12px",
  },
  tableItem: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    padding: "16px 24px",
    borderBottom: "1px solid #e9eaeb",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  itemDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  itemText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
  },
});

export const SwotAnalyzTable = () => {
  const classes = useStyles();
  const [selectedCategory, setSelectedCategory] = useState<
    "strengths" | "weaknesses" | "opportunities" | "threats"
  >("strengths");

  const selectedData = swotData.find(
    (item) => item.category === selectedCategory
  );

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>SWOT Analysis</h3>
      </div>

      <div className={classes.chartSection}>
        <div className={classes.pieChart}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                dataKey="value"
                startAngle={90}
                endAngle={450}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={classes.legend}>
          {pieData.map((item, index) => (
            <div key={index} className={classes.legendItem}>
              <div
                className={classes.legendDot}
                style={{ backgroundColor: item.color }}
              />
              <Text className={classes.legendText}>{item.name}</Text>
            </div>
          ))}
        </div>
      </div>

      <div className={classes.segmentSection}>
        <Segmented
          className={classes.segment}
          options={[
            { label: "Strength", value: "strengths" },
            { label: "Weakness", value: "weaknesses" },
            { label: "Opportunity", value: "opportunities" },
            { label: "Threats", value: "threats" },
          ]}
          value={selectedCategory}
          onChange={(value) =>
            setSelectedCategory(value as typeof selectedCategory)
          }
        />
      </div>

      <div className={classes.tableSection}>
        {selectedData?.items.map((item, index) => (
          <div key={index} className={classes.tableItem}>
            <div
              className={classes.itemDot}
              style={{ backgroundColor: COLORS[selectedCategory] }}
            />
            <Text className={classes.itemText}>{item}</Text>
          </div>
        ))}
      </div>
    </div>
  );
};
