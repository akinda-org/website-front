import { useState } from "react";
import { ChartBlock } from "../../../../../../../components/Charts";
import { DividendLineChart } from "./LineChart";

const priceDividendData = [
  { month: "Jan", price: 125.5, dividend: 0.45 },
  { month: "Feb", price: 118.75, dividend: 0.78 },
  { month: "Mar", price: 122.3, dividend: 0.32 },
  { month: "Apr", price: 108.9, dividend: 0.48 },
  { month: "May", price: 115.25, dividend: 0.15 },
  { month: "Jun", price: 128.8, dividend: 0.65 },
  { month: "Jul", price: 134.2, dividend: 0.42 },
  { month: "Aug", price: 112.45, dividend: 0.51 },
  { month: "Sep", price: 119.6, dividend: 0.44 },
  { month: "Oct", price: 105.8, dividend: 0.56 },
  { month: "Nov", price: 132.1, dividend: 0.72 },
  { month: "Dec", price: 127.35, dividend: 0.38 },
];

const timeRanges = ["12 months", "30 days", "7 days", "24 hours"];

const series = [
  {
    dataKey: "price",
    name: "Price",
    stroke: "#7F56D9", // Purple color matching the design
    strokeWidth: 3,
    dot: false,
    activeDot: { r: 4, fill: "#7F56D9" },
  },
];

export const PriceDividendHistory = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState("12 months");

  const formatTooltipValue = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  const formatYAxisTick = (value: number) => {
    return `$${value.toFixed(0)}`;
  };

  const dividendData = [
    { month: "Jan", value: 123 },
    { month: "Feb", value: 535 },
    { month: "Mar", value: 534 },
    { month: "Apr", value: 567 },
    { month: "May", value: 765 },
    { month: "Jnu", value: 234 },
    { month: "July", value: 98 },
    { month: "Aug", value: 765 },
    { month: "Sep", value: 534 },
    { month: "Oct", value: 875 },
    { month: "Nov", value: 534 },
    { month: "DEc", value: 768 },

    // ... more data points matching the volatility pattern
  ];

  return (
    <ChartBlock
      title="Price & Dividend History"
      timeRanges={timeRanges}
      selectedTimeRange={selectedTimeRange}
      onTimeRangeChange={setSelectedTimeRange}
    >
      <DividendLineChart data={dividendData} height={300} />
    </ChartBlock>
  );
};
