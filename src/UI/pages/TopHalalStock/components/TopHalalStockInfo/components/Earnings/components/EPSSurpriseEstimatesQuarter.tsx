import React from "react";
import dayjs from "dayjs";
import { useParams } from "react-router-dom";
import { createUseStyles } from "react-jss";
import {
  BarChart,
  type BarChartData,
  type BarChartSeries,
} from "../../../../../../../../UI/components/Charts";
import { useEarnings } from "../../../../../../../../api/services/financial-integration.hooks";
import type { EarningsItem } from "../../../../../../../../api/services/financial-integration.type";
import { useTranslation } from "react-i18next";

const useStyles = createUseStyles({
  stateContainer: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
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
    color: "var(--app-text-heading)",
    margin: 0,
  },
  stateText: {
    fontSize: "14px",
    color: "var(--app-text-muted)",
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
  const { t } = useTranslation();
  const { symbol } = useParams<{ symbol: string }>();

  const epsSeries = React.useMemo<BarChartSeries[]>(
    () => [
      {
        dataKey: "actual",
        name: t("pages.topHalal.info.earnings.epsQuarterChart.epsActual"),
        fill: "#8B5CF6",
        radius: [4, 4, 4, 4],
        barSize: 32,
      },
      {
        dataKey: "estimate",
        name: t("pages.topHalal.info.earnings.epsQuarterChart.epsEstimated"),
        fill: "#535862",
        radius: [4, 4, 4, 4],
        barSize: 32,
      },
    ],
    [t],
  );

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

  const chartTitle = t("pages.topHalal.info.earnings.epsQuarterChart.title");

  if (isLoading) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>{chartTitle}</h3>
        <p className={classes.stateText}>
          {t("pages.topHalal.info.earnings.epsSurprise.loading")}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>{chartTitle}</h3>
        <p className={classes.stateText}>
          {t("pages.topHalal.info.earnings.epsSurprise.errorLoading", {
            message: error.message,
          })}
        </p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className={classes.stateContainer}>
        <h3 className={classes.stateTitle}>{chartTitle}</h3>
        <p className={classes.stateText}>
          {t("pages.topHalal.info.earnings.epsSurprise.noData")}
        </p>
      </div>
    );
  }

  return (
    <BarChart
      title={chartTitle}
      data={chartData}
      series={epsSeries}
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
