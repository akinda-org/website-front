import { useState } from "react";
import {
  ChartBlock,
  BarChart,
  type BarChartData,
  type BarChartSeries,
} from "../../../../../../../components/Charts";

const dividendData: BarChartData[] = [
  { month: "Jan", dividend: 0.45 },
  { month: "Feb", dividend: 0.78 },
  { month: "Mar", dividend: 0.32 },
  { month: "Apr", dividend: 0.48 },
  { month: "May", dividend: 0.15 },
  { month: "Jun", dividend: 0.65 },
  { month: "Jul", dividend: 0.42 },
  { month: "Aug", dividend: 0.51 },
  { month: "Sep", dividend: 0.44 },
  { month: "Oct", dividend: 0.56 },
  { month: "Nov", dividend: 0.72 },
  { month: "Dec", dividend: 0.38 },
];

const timeRanges = ["12 months", "30 days", "7 days", "24 hours"];

const series: BarChartSeries[] = [
  {
    dataKey: "dividend",
    name: "Dividend",
    fill: "#535862",
    radius: [4, 4, 0, 0],
    barSize: 32,
  },
];

export const DividendHistory = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState("12 months");

  const formatTooltipValue = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  const formatYAxisTick = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  return (
    <ChartBlock
      title="Dividend History"
      timeRanges={timeRanges}
      selectedTimeRange={selectedTimeRange}
      onTimeRangeChange={setSelectedTimeRange}
    >
      <BarChart
        data={dividendData}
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
