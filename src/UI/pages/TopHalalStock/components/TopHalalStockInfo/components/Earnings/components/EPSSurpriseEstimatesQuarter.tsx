import React from "react";
import dayjs from "dayjs";
import { useParams } from "react-router-dom";
import { createUseStyles } from "react-jss";
import {
  BarChart,
  type BarChartData,
  type BarChartSeries,
} from "../../../../../../../../UI/components/Charts";
import { Color } from "../../../../../../../../assets/colors";
import { useEarnings } from "../../../../../../../../api/services/financial-integration.hooks";
import type { EarningsItem } from "../../../../../../../../api/services/financial-integration.type";

const EPS_SERIES: BarChartSeries[] = [
  {
    dataKey: "actual",
    name: "EPS Actual",
    fill: "#8B5CF6",
    radius: [4, 4, 4, 4],
    barSize: 32,
  },
  {
    dataKey: "estimate",
    name: "EPS Estimated",
    fill: "#535862",
    radius: [4, 4, 4, 4],
    barSize: 32,
  },
];

const useStyles = createUseStyles({
  stateContainer: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    padding: "24px",
    minHeight: 300,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  stateTitle: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  stateText: {
    fontSize: "14px",
    color: Color.text.quaternary["500"],
    margin: 0,
    textAlign: "center",
  },
});

const formatQuarterLabel = (dateString: string): string => {
  const parsedDate = dayjs(dateString);

  if (!parsedDate.isValid()) {
    return dateString;
  }

  const quarter = Math.floor(parsedDate.month() / 3) + 1;
  return `Q${quarter} ${parsedDate.year()}`;
};

const hasEpsValues = (item: EarningsItem): boolean => {
  return item.epsActual != null || item.epsEstimated != null;
};

export const EPSSurpriseEstimatesQuarter: React.FC = () => {
  const classes = useStyles();
  const { symbol } = useParams<{ symbol: string }>();

  const { data, isLoading, error } = useEarnings(
    { symbol: symbol ?? "" },
    { enabled: Boolean(symbol) }
  );

  const chartData = React.useMemo<BarChartData[]>(() => {
    if (!data?.data?.length) {
      return [];
    }

    return [...data.data]
      .filter(hasEpsValues)
      .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf())
      .map((item) => ({
        period: formatQuarterLabel(item.date),
        actual: item.epsActual ?? 0,
        estimate: item.epsEstimated ?? 0,
      }));
  }, [data]);

  const formatTooltipValue = React.useCallback(
    (value: number, _name: string) => {
      return `$${value?.toFixed(2)}`;
    },
    []
  );

  if (isLoading) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>
          EPS Surprise & Estimates by Quarter
        </h3>
        <p className={classes.stateText}>Loading earnings data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>
          EPS Surprise & Estimates by Quarter
        </h3>
        <p className={classes.stateText}>
          Error loading earnings data: {error.message}
        </p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>
          EPS Surprise & Estimates by Quarter
        </h3>
        <p className={classes.stateText}>No earnings data available.</p>
      </div>
    );
  }

  return (
    <BarChart
      title="EPS Surprise & Estimates by Quarter"
      data={chartData}
      series={EPS_SERIES}
      xAxisKey="period"
      height={300}
      showGrid
      showLegend
      showTooltip
      showYAxis
      formatTooltipValue={formatTooltipValue}
    />
  );
};
