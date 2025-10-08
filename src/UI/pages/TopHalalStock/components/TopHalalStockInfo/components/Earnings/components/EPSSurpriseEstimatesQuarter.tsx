import { StackedBarChart } from "../../../../../../../../../src/UI/components/Charts/StackedBarChart";
import type {
  StackedBarData,
  StackedBarSeries,
} from "../../../../../../../../../src/UI/components/Charts/StackedBarChart";

const mockDividendData: StackedBarData[] = [
  {
    month: "Jan",
    actual: 2.1,
    estimate: 1.4,
  },
  {
    month: "Feb",
    actual: 2.8,
    estimate: 1.0,
  },
  {
    month: "Mar",
    actual: 2.0,
    estimate: 1.6,
  },
  {
    month: "Apr",
    actual: 2.3,
    estimate: 1.2,
  },
  {
    month: "May",
    actual: 2.0,
    estimate: 1.6,
  },
  {
    month: "Jun",
    actual: 2.5,
    estimate: 1.1,
  },
  {
    month: "Jul",
    actual: 2.1,
    estimate: 1.4,
  },
  {
    month: "Aug",
    actual: 2.3,
    estimate: 1.2,
  },
  {
    month: "Sep",
    actual: 2.1,
    estimate: 1.4,
  },
  {
    month: "Oct",
    actual: 2.3,
    estimate: 1.2,
  },
  {
    month: "Nov",
    actual: 2.5,
    estimate: 1.1,
  },
  {
    month: "Dec",
    actual: 2.1,
    estimate: 1.4,
  },
];

const dividendSeries: StackedBarSeries[] = [
  {
    dataKey: "actual",
    name: "Dividend Actual",
    fill: "#8B5CF6",
    radius: [0, 0, 4, 4],
  },
  {
    dataKey: "estimate",
    name: "Dividend Estimate",
    fill: "#E5E7EB",
    radius: [4, 4, 0, 0],
  },
];

export const EPSSurpriseEstimatesQuarter = () => {
  const formatTooltipValue = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  return (
    <StackedBarChart
      title="Dividend Actual vs Estimate"
      data={mockDividendData}
      series={dividendSeries}
      xAxisKey="month"
      height={300}
      showGrid={true}
      showLegend={true}
      showTooltip={true}
      formatTooltipValue={formatTooltipValue}
    />
  );
};
