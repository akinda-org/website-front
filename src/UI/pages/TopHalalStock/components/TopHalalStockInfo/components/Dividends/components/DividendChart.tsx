import { useMemo } from "react";
import {
  BarChart,
  type BarChartData,
  type BarChartSeries,
} from "../../../../../../../../../src/UI/components/Charts";
import { useHistoricalPriceEod } from "../../../../../../../../api/services/financial-integration.hooks";

interface DividendChartProps {
  symbol?: string;
}

const dividendSeries: BarChartSeries[] = [
  {
    dataKey: "actual",
    name: "Dividend Actual",
    fill: "#8B5CF6",
    radius: [4, 4, 4, 4],
    barSize: 32,
  },
  {
    dataKey: "estimate",
    name: "Dividend Estimate",
    fill: "#E5E7EB",
    radius: [4, 4, 4, 4],
    barSize: 32,
  },
];

const formatTooltipValue = (value: number, _name: string) =>
  `$${value?.toFixed(2)}`;

const formatDateParam = (date: Date) => date.toISOString().split("T")[0];

export const DividendChart = ({ symbol = "AAPL" }: DividendChartProps) => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setFullYear(endDate.getFullYear() - 1);

  const { data, isLoading, error } = useHistoricalPriceEod(
    {
      symbol,
      from: formatDateParam(startDate),
      to: formatDateParam(endDate),
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const chartData: BarChartData[] = useMemo(() => {
    const records = data?.data ?? [];

    if (!records.length) {
      return [];
    }

    const monthlyAggregation = new Map<
      string,
      {
        label: string;
        actualSum: number;
        estimateSum: number;
        count: number;
      }
    >();

    records.forEach((record) => {
      if (!record.date) {
        return;
      }

      const date = new Date(record.date);
      if (Number.isNaN(date.getTime())) {
        return;
      }

      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      const monthLabel = date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });

      const actualValue =
        typeof record.adjClose === "number" ? record.adjClose : null;
      const estimateValue =
        typeof record.adjOpen === "number"
          ? record.adjOpen
          : typeof record.adjClose === "number"
          ? record.adjClose
          : null;

      if (actualValue === null && estimateValue === null) {
        return;
      }

      if (!monthlyAggregation.has(monthKey)) {
        monthlyAggregation.set(monthKey, {
          label: monthLabel,
          actualSum: 0,
          estimateSum: 0,
          count: 0,
        });
      }

      const aggregated = monthlyAggregation.get(monthKey);
      if (!aggregated) {
        return;
      }

      aggregated.actualSum += actualValue ?? 0;
      aggregated.estimateSum += estimateValue ?? 0;
      aggregated.count += 1;
    });

    const aggregatedArray = Array.from(monthlyAggregation.entries())
      .map(([key, entry]) => ({
        key,
        month: entry.label,
        actual: entry.count ? entry.actualSum / entry.count : 0,
        estimate: entry.count ? entry.estimateSum / entry.count : 0,
      }))
      .filter((entry) => entry.actual > 0 || entry.estimate > 0)
      .sort((a, b) => {
        const [yearA, monthA] = a.key.split("-").map(Number);
        const [yearB, monthB] = b.key.split("-").map(Number);
        if (yearA === yearB) {
          return monthA - monthB;
        }
        return yearA - yearB;
      });

    return aggregatedArray.slice(-12).map(({ key: _key, ...rest }) => rest);
  }, [data?.data]);

  if (isLoading) {
    return <div>Loading dividend data…</div>;
  }

  if (error) {
    return (
      <div>{`Failed to load dividend data: ${
        error.message ?? "Unknown error"
      }`}</div>
    );
  }

  if (!chartData.length) {
    return <div>No dividend data available.</div>;
  }

  return (
    <BarChart
      title="Dividend Actual vs Estimate"
      data={chartData}
      series={dividendSeries}
      xAxisKey="month"
      height={300}
      showGrid
      showLegend
      showTooltip
      showYAxis
      formatTooltipValue={formatTooltipValue}
    />
  );
};
