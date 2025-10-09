import { useState } from "react";
import { ChartBlock } from "../../../../../../../components/Charts";
import { DividendLineChart } from "./LineChart";

const timeRanges = ["12 months", "30 days", "7 days", "24 hours"];

export const PriceDividendHistory = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState("12 months");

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
