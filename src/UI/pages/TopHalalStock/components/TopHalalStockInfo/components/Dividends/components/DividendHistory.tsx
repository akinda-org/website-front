import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  ChartBlock,
  BarChart,
  type BarChartData,
  type BarChartSeries,
} from "../../../../../../../components/Charts";
import { useHistoricalDividends } from "../../../../../../../../api/services/financial-integration.hooks";
import { useTranslation } from "react-i18next";

interface DividendHistoryProps {
  symbol?: string;
}

export const DividendHistory: React.FC<DividendHistoryProps> = ({
  symbol: propSymbol,
}) => {
  const { t } = useTranslation();
  const params = useParams();
  const symbol = propSymbol || params.symbol || "";

  const series = useMemo<BarChartSeries[]>(
    () => [
      {
        dataKey: "dividend",
        name: t("pages.topHalal.info.dividendHistory.legendDividend"),
        fill: "#535862",
        radius: [4, 4, 0, 0],
        barSize: 32,
      },
    ],
    [t],
  );

  const { data, isLoading, error } = useHistoricalDividends(
    { symbol, limit: 12 },
    {
      enabled: Boolean(symbol),
      refetchOnWindowFocus: false,
    }
  );

  // Transform API data to chart format (quarterly data)
  const chartData = useMemo<BarChartData[]>(() => {
    if (!data?.data?.historical || data.data.historical.length === 0) {
      return [];
    }

    const historical = data.data.historical;

    // Group by quarter
    const quarterlyData: Array<{
      quarter: string;
      date: Date;
      dividend: number;
    }> = [];

    historical.forEach((item) => {
      const date = new Date(item.date);
      const year = date.getFullYear();
      const month = date.getMonth(); // 0-11
      const quarter = Math.floor(month / 3) + 1; // 1-4
      const quarterKey = `Q${quarter} ${year}`;

      // Use dividend field if available, otherwise use change or calculate from price
      const dividendValue =
        (item as any).dividend !== undefined
          ? (item as any).dividend
          : item.change !== undefined
          ? Math.abs(item.change)
          : item.changePercent !== undefined
          ? Math.abs(item.changePercent) * item.close * 0.01
          : 0;

      quarterlyData.push({
        quarter: quarterKey,
        date: new Date(date),
        dividend: dividendValue,
      });
    });

    // Group by quarter and calculate average if multiple entries per quarter
    const quarterMap: Record<string, number[]> = {};
    quarterlyData.forEach((item) => {
      if (!quarterMap[item.quarter]) {
        quarterMap[item.quarter] = [];
      }
      quarterMap[item.quarter].push(item.dividend);
    });

    // Calculate average dividend per quarter and sort by date
    return Object.entries(quarterMap)
      .map(([quarter, values]) => {
        // Extract date from first item in this quarter for sorting
        const quarterItem = quarterlyData.find(
          (item) => item.quarter === quarter
        );
        return {
          month: quarter,
          dividend:
            values.reduce((sum, val) => sum + val, 0) / values.length || 0,
          sortDate: quarterItem?.date || new Date(0),
        };
      })
      .sort((a, b) => a.sortDate.getTime() - b.sortDate.getTime())
      .map(({ sortDate, ...rest }) => rest); // Remove sortDate from final result
  }, [data]);

  const formatTooltipValue = (value: number) => {
    return `$${value?.toFixed(2)}`;
  };

  const formatYAxisTick = (value: number) => {
    return `$${value?.toFixed(2)}`;
  };

  const chartTitle = t("pages.topHalal.info.dividendHistory.title");

  if (error) {
    return (
      <ChartBlock
        title={chartTitle}
        timeRanges={[]}
        selectedTimeRange=""
        onTimeRangeChange={() => {}}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "280px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.dividendHistory.errorLoading", {
            message: error.message,
          })}
        </div>
      </ChartBlock>
    );
  }

  if (isLoading) {
    return (
      <ChartBlock
        title={chartTitle}
        timeRanges={[]}
        selectedTimeRange=""
        onTimeRangeChange={() => {}}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "280px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.dividendHistory.loading")}
        </div>
      </ChartBlock>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <ChartBlock
        title={chartTitle}
        timeRanges={[]}
        selectedTimeRange=""
        onTimeRangeChange={() => {}}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "280px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.dividendHistory.noData")}
        </div>
      </ChartBlock>
    );
  }

  return (
    <ChartBlock
      title={chartTitle}
      timeRanges={[]}
      selectedTimeRange=""
      onTimeRangeChange={() => {}}
    >
      <BarChart
        data={chartData}
        series={series}
        xAxisKey="month"
        height={280}
        showGrid={true}
        showLegend={false}
        showTooltip={true}
        showYAxis={false}
        formatTooltipValue={formatTooltipValue}
        formatYAxisTick={formatYAxisTick}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      />
    </ChartBlock>
  );
};
