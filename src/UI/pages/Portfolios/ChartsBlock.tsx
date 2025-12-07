import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";
import styles from "./ChartsBlock.module.css";
import type { PortfolioAnalyticsResponse } from "../../../api/services/portfolio.type";

/**
 * Responsive PieChart width for desktop/mobile.
 */
const PIE_CHART_WIDTH_DESKTOP = 480;
const PIE_CHART_WIDTH_MOBILE = 300;
const PIE_CHART_HEIGHT = 300;

/**
 * Custom hook to detect mobile screen.
 * @returns {boolean}
 */
const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth <= 600);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 600);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return isMobile;
};

const COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#6366f1",
  "#f59e0b",
  "#9ca3af",
];

/**
 * Format percentage value with 2 decimal places
 */
const formatPercentage = (value: number): string => {
  return `${Number(value).toFixed(2)}%`;
};

export default function ChartsBlock({
  analyticsResponse,
  isLoading,
}: {
  analyticsResponse?: PortfolioAnalyticsResponse;
  isLoading: boolean;
}) {
  const isMobile = useIsMobile();

  const pieChartWidth = isMobile
    ? PIE_CHART_WIDTH_MOBILE
    : PIE_CHART_WIDTH_DESKTOP;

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
            <PieChart width={pieChartWidth} height={PIE_CHART_HEIGHT}>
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
              <Legend
                layout="vertical"
                align={isMobile ? "center" : "right"}
                verticalAlign={isMobile ? "bottom" : "middle"}
              />
              <Tooltip formatter={(value: number) => formatPercentage(value)} />
            </PieChart>
          </div>
        )}
        {industryData.length > 0 && (
          <div className={styles.block}>
            <h2 className={styles.title}>Industries</h2>
            <PieChart width={pieChartWidth} height={PIE_CHART_HEIGHT}>
              <Pie
                data={industryData}
                cx="50%"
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
              <Tooltip formatter={(value: number) => formatPercentage(value)} />
              <Legend
                layout="vertical"
                align={isMobile ? "center" : "right"}
                verticalAlign={isMobile ? "bottom" : "middle"}
              />
            </PieChart>
          </div>
        )}
      </div>
    </div>
  );
}
