import React, { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { ChartBlock } from "../../../../../../../components/Charts";
import { DividendLineChart } from "./LineChart";
import { useHistoricalPriceEod } from "../../../../../../../../api/services/financial-integration.hooks";
import { useTranslation } from "react-i18next";

const timeRanges = ["12 months", "30 days", "7 days", "24 hours"];

interface PriceDividendHistoryProps {
  symbol?: string;
}

export const PriceDividendHistory: React.FC<PriceDividendHistoryProps> = ({
  symbol: propSymbol,
}) => {
  const { t } = useTranslation();
  const params = useParams();
  const symbol = propSymbol || params.symbol || "";
  const [selectedTimeRange, setSelectedTimeRange] = useState("12 months");

  // Calculate date range based on selected time range
  const { from, to } = useMemo(() => {
    const today = new Date();
    const toDate = new Date(today);
    toDate.setHours(23, 59, 59, 999);

    let fromDate = new Date();

    switch (selectedTimeRange) {
      case "12 months":
        fromDate.setFullYear(today.getFullYear() - 1);
        break;
      case "30 days":
        fromDate.setDate(today.getDate() - 30);
        break;
      case "7 days":
        fromDate.setDate(today.getDate() - 7);
        break;
      case "24 hours":
        fromDate.setDate(today.getDate() - 1);
        break;
      default:
        fromDate.setFullYear(today.getFullYear() - 1);
    }

    fromDate.setHours(0, 0, 0, 0);

    return {
      from: fromDate.toISOString().split("T")[0],
      to: toDate.toISOString().split("T")[0],
    };
  }, [selectedTimeRange]);

  const { data, isLoading, error } = useHistoricalPriceEod(
    { symbol, from, to },
    {
      enabled: Boolean(symbol),
      refetchOnWindowFocus: false,
    }
  );

  // Transform API data to chart format
  const chartData = useMemo(() => {
    if (!data?.data || data.data.length === 0) {
      return [];
    }

    const historical = data.data;

    // Group by month for "12 months", by day for shorter ranges
    if (selectedTimeRange === "12 months") {
      const monthlyData: Record<string, number[]> = {};

      historical.forEach((item) => {
        const date = new Date(item.date);
        const monthKey = date.toLocaleDateString("en-US", {
          month: "short",
        });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = [];
        }
        monthlyData[monthKey].push(item.adjClose);
      });

      // Calculate average price per month
      return Object.entries(monthlyData)
        .map(([month, values]) => ({
          month,
          value: values.reduce((sum, val) => sum + val, 0) / values.length || 0,
        }))
        .sort((a, b) => {
          const monthOrder = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];
          return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
        });
    } else {
      // For shorter ranges, show daily data
      return historical
        .map((item) => {
          const date = new Date(item.date);
          const dayKey = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });

          return {
            month: dayKey,
            value: item.adjClose,
          };
        })
        .reverse(); // Show oldest first
    }
  }, [data, selectedTimeRange]);

  const priceChartTitle = t("pages.topHalal.info.priceDividend.title");

  if (error) {
    return (
      <ChartBlock
        title={priceChartTitle}
        timeRanges={timeRanges}
        selectedTimeRange={selectedTimeRange}
        onTimeRangeChange={setSelectedTimeRange}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "300px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.priceDividendHistory.errorLoading", {
            message: error.message,
          })}
        </div>
      </ChartBlock>
    );
  }

  if (isLoading) {
    return (
      <ChartBlock
        title={priceChartTitle}
        timeRanges={timeRanges}
        selectedTimeRange={selectedTimeRange}
        onTimeRangeChange={setSelectedTimeRange}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "300px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.priceDividend.loading")}
        </div>
      </ChartBlock>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <ChartBlock
        title={priceChartTitle}
        timeRanges={timeRanges}
        selectedTimeRange={selectedTimeRange}
        onTimeRangeChange={setSelectedTimeRange}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "300px",
            color: "var(--app-text-muted)",
            fontSize: "14px",
          }}
        >
          {t("pages.topHalal.info.priceDividendHistory.noData")}
        </div>
      </ChartBlock>
    );
  }

  return (
    <ChartBlock
      title={priceChartTitle}
      timeRanges={timeRanges}
      selectedTimeRange={selectedTimeRange}
      onTimeRangeChange={setSelectedTimeRange}
    >
      <DividendLineChart data={chartData} height={300} />
    </ChartBlock>
  );
};
