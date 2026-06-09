import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import styles from "./ChartsBlock.module.css";
import type { PortfolioAnalyticsResponse } from "../../../api/services/portfolio.type";

const PIE_CHART_HEIGHT_DESKTOP = 300;
const PIE_CHART_HEIGHT_MOBILE = 200;

const tooltipStyles = {
  backgroundColor: "var(--app-surface)",
  border: "1px solid var(--app-border)",
  borderRadius: 8,
  color: "var(--app-text)",
} as const;

/**
 * Custom hook to detect mobile screen.
 * @returns {boolean}
 */
const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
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

interface CustomLegendPayloadItem {
  value: string;
  color?: string;
  percentage: number;
}

/**
 * Format percentage value with 2 decimal places
 */
const formatPercentage = (value: number): string => {
  return `${Number(value).toFixed(2)}%`;
};

// We keep this loosely typed to avoid conflicts between
// Legend and DefaultLegendContent prop types in Recharts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderLegend = (props: any) => {
  const payload = props?.payload as CustomLegendPayloadItem[] | undefined;

  if (!payload || payload.length === 0) {
    return null;
  }

  return (
    <ul className={styles.legend}>
      {payload.map((entry) => (
        <li key={entry.value} className={styles.legendItem}>
          <span
            className={styles.legendBullet}
            style={{ backgroundColor: entry.color || "#000" }}
          />
          <span className={styles.legendLabel}>
            {entry.value} ({formatPercentage(entry.percentage)})
          </span>
        </li>
      ))}
    </ul>
  );
};

export default function ChartsBlock({
  analyticsResponse,
  isLoading,
}: {
  analyticsResponse?: PortfolioAnalyticsResponse;
  isLoading: boolean;
}) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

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
        <h2 className={styles.heading}>
          {t("pages.portfolios.charts.symbolDistribution")}
        </h2>
        <div className={styles.blocks}>
          <div className={styles.block}>
            {t("pages.portfolios.charts.loading")}
          </div>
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

  const sectorLegendPayload =
    sectorData.length > 0
      ? sectorData.map((item, index) => ({
          value: item.name,
          color: COLORS[index % COLORS.length],
          percentage: item.value,
        }))
      : [];

  const industryLegendPayload =
    industryData.length > 0
      ? industryData.map((item, index) => ({
          value: item.name,
          color: COLORS[index % COLORS.length],
          percentage: item.value,
        }))
      : [];

  return (
    <div className={styles.row}>
      {sectorData.length > 0 && (
        <div className={styles.wrapper}>
          <h2 className={styles.heading}>
            {t("pages.portfolios.charts.sectorAllocation")}
          </h2>
          <div className={styles.blocks}>
            <div className={styles.block}>
              <div className={styles.chartAndLegend}>
                <div className={styles.chartWrapper}>
                  <ResponsiveContainer width="100%" height={isMobile ? PIE_CHART_HEIGHT_MOBILE : PIE_CHART_HEIGHT_DESKTOP}>
                    <PieChart>
                      <Pie
                        data={sectorData}
                        cx="50%"
                        cy="50%"
                        innerRadius={isMobile ? 45 : 60}
                        outerRadius={isMobile ? 80 : 98}
                        dataKey="value"
                      >
                        {sectorData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyles}
                        formatter={(value: number) => formatPercentage(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {!isMobile && sectorLegendPayload.length > 0 && (
                  <div className={styles.desktopLegend}>
                    {renderLegend({ payload: sectorLegendPayload })}
                  </div>
                )}
              </div>
              {isMobile && sectorLegendPayload.length > 0 && (
                <div className={styles.mobileLegend}>
                  {renderLegend({ payload: sectorLegendPayload })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {industryData.length > 0 && (
        <div className={styles.wrapper}>
          <h2 className={styles.heading}>
            {t("pages.portfolios.charts.industryAllocation")}
          </h2>
          <div className={styles.blocks}>
            <div className={styles.block}>
              <div className={styles.chartAndLegend}>
                <div className={styles.chartWrapper}>
                  <ResponsiveContainer width="100%" height={isMobile ? PIE_CHART_HEIGHT_MOBILE : PIE_CHART_HEIGHT_DESKTOP}>
                    <PieChart>
                      <Pie
                        data={industryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={isMobile ? 45 : 60}
                        outerRadius={isMobile ? 80 : 98}
                        dataKey="value"
                      >
                        {industryData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyles}
                        formatter={(value: number) => formatPercentage(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {!isMobile && industryLegendPayload.length > 0 && (
                  <div className={styles.desktopLegend}>
                    {renderLegend({ payload: industryLegendPayload })}
                  </div>
                )}
              </div>
              {isMobile && industryLegendPayload.length > 0 && (
                <div className={styles.mobileLegend}>
                  {renderLegend({ payload: industryLegendPayload })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
