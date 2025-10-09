import React from "react";
import { Segmented } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    padding: "24px",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "32px",
    alignItems: "flex-start",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 24px 0",
    gridColumn: "1 / -1",
  },
  chartSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "24px",
  },
  legendContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    width: "100%",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "#6B7280",
    fontWeight: "500",
  },
  legendDot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
  },
  strengthColor: {
    backgroundColor: "#2563EB",
  },
  weaknessColor: {
    backgroundColor: "#F59E0B",
  },
  opportunityColor: {
    backgroundColor: "#10B981",
  },
  threatsColor: {
    backgroundColor: "#EF4444",
  },
  contentSection: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  contentList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  listItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "20px",
  },
  bulletPoint: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    marginTop: "6px",
    flexShrink: 0,
  },
  strengthBullet: {
    backgroundColor: "#2563EB",
  },
  weaknessBullet: {
    backgroundColor: "#F59E0B",
  },
  opportunityBullet: {
    backgroundColor: "#10B981",
  },
  threatsBullet: {
    backgroundColor: "#EF4444",
  },
});

// SWOT data for donut chart
const swotData = [
  {
    name: "Strength",
    value: 50,
    color: "#2563EB",
  },
  {
    name: "Weakness",
    value: 25,
    color: "#F59E0B",
  },
  {
    name: "Opportunity",
    value: 15,
    color: "#10B981",
  },
  {
    name: "Threats",
    value: 10,
    color: "#EF4444",
  },
];

// Content for each SWOT category
const swotContent = {
  Strength: [
    "25% subscriber growth in Q1",
    "3.2% customer churn (industry average: 4-6%)",
    "Strong brand recognition in target market",
    "Robust financial position with low debt",
    "Innovative product development pipeline",
  ],
  Weakness: [
    "Limited international market presence",
    "High customer acquisition costs",
    "Dependence on key suppliers",
    "Seasonal revenue fluctuations",
    "Limited diversification in product portfolio",
  ],
  Opportunity: [
    "Expanding into emerging markets",
    "Digital transformation initiatives",
    "Strategic partnerships and acquisitions",
    "Growing demand for sustainable solutions",
    "New technology adoption opportunities",
  ],
  Threats: [
    "Intense competitive pressure",
    "Economic downturn risks",
    "Regulatory changes in key markets",
    "Supply chain disruptions",
    "Cybersecurity threats",
  ],
};

export const SwotAnalysis = () => {
  const classes = useStyles();
  const [selectedCategory, setSelectedCategory] = React.useState("Strength");

  const getBulletClass = (category: string) => {
    switch (category) {
      case "Strength":
        return `${classes.bulletPoint} ${classes.strengthBullet}`;
      case "Weakness":
        return `${classes.bulletPoint} ${classes.weaknessBullet}`;
      case "Opportunity":
        return `${classes.bulletPoint} ${classes.opportunityBullet}`;
      case "Threats":
        return `${classes.bulletPoint} ${classes.threatsBullet}`;
      default:
        return classes.bulletPoint;
    }
  };

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>SWOT Analysis</h3>

      <div className={classes.chartSection}>
        <PieChartComponent data={swotData} />

        <div className={classes.legendContainer}>
          {swotData.map((item, index) => (
            <div key={index} className={classes.legendItem}>
              <div
                className={`${classes.legendDot} ${
                  item.name === "Strength"
                    ? classes.strengthColor
                    : item.name === "Weakness"
                    ? classes.weaknessColor
                    : item.name === "Opportunity"
                    ? classes.opportunityColor
                    : classes.threatsColor
                }`}
              />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={classes.contentSection}>
        <Segmented
          size="large"
          options={["Strength", "Weakness", "Opportunity", "Threats"]}
          value={selectedCategory}
          onChange={(value) => setSelectedCategory(value as string)}
        />

        <div className={classes.contentList}>
          {swotContent[selectedCategory as keyof typeof swotContent].map(
            (item, index) => (
              <div key={index} className={classes.listItem}>
                <div className={getBulletClass(selectedCategory)} />
                <span>{item}</span>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
