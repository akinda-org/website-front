import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";
import styles from "./ChartsBlock.module.css";
import type { PortfolioAnalyticsResponse } from "../../../api/services/portfolio.type";

const COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#6366f1",
  "#f59e0b",
  "#9ca3af",
];

export default function ChartsBlock({
  analyticsResponse,
  isLoading,
}: {
  analyticsResponse?: PortfolioAnalyticsResponse;
  isLoading: boolean;
}) {
  const sectorData =
    analyticsResponse?.data?.sector_analitics?.map((item) => ({
      name: item.name,
      value: item.percentage,
    })) || [];

  const industryData =
    analyticsResponse?.data?.industry_analitics?.map((item) => ({
      name: item.name,
      value: item.percentage,
    })) || [];

  if (isLoading) {
    return (
      <div className={styles.wrapper}>
        <h1 className={styles.heading}>Symbol Distribution</h1>
        <div className={styles.blocks}>
          <div className={styles.block}>Loading...</div>
        </div>
      </div>
    );
  }

  if (
    !analyticsResponse?.data ||
    (!sectorData.length && !industryData.length)
  ) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.heading}>Symbol Distribution</h1>
      <div className={styles.blocks}>
        {sectorData.length > 0 && (
          <div className={styles.block}>
            <h2 className={styles.title}>Stock Sectors</h2>
            <PieChart width={480} height={300}>
              <Pie
                data={sectorData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
              >
                {sectorData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Legend layout="vertical" align="right" verticalAlign="middle" />
              <Tooltip />
            </PieChart>
          </div>
        )}
        {industryData.length > 0 && (
          <div className={styles.block}>
            <h2 className={styles.title}>Industries</h2>
            <PieChart width={480} height={300}>
              <Pie
                data={industryData}
                cx="40%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
              >
                {industryData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </div>
        )}
      </div>
    </div>
  );
}
