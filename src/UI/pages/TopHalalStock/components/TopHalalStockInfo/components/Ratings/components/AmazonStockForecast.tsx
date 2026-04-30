import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { createUseStyles } from "react-jss";
import dayjs from "dayjs";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import type { DotProps } from "recharts";
import type { ColumnsType } from "antd/es/table";
import { Color } from "../../../../../../../../assets/colors";
import { useStockAnalysis } from "../../../../../../../../api/services/financial-integration.hooks";
import {
  LineChart,
  type LineChartData,
} from "../../../../../../../components/Charts";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { ForecastDescription } from "./ForecastDescription";

const useStyles = createUseStyles({
  container: {
    padding: "24px",
    marginBottom: "32px",
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    display: "grid",
    gridTemplateColumns: "1fr 315px",
    gap: "24px",
    "@media (max-width: 1300px)": {
      gridTemplateColumns: "1fr",
      padding: "16px",
      gap: "16px",
    },
  },
  title: {
    fontSize: "24px",
    fontWeight: 600,
    lineHeight: "32px",
    color: "var(--app-text-heading)",
    margin: 0,
    "@media (max-width: 768px)": {
      fontSize: "20px",
      lineHeight: "28px",
    },
  },
  chartContainer: {
    position: "relative",
    width: "100%",
    minHeight: "300px",
    border: "none",
    padding: "0",
    marginBottom: "24px",
    "& .container": {
      padding: "0 !important",
    },
    "@media (max-width: 768px)": {
      minHeight: "350px",
      overflowX: "auto",
    },
  },
  tableContainer: {
    "& .ant-table": {
      border: "1px solid var(--app-border)",
      borderRadius: "8px",
    },
  },
  metricCell: {
    fontWeight: 500,
    color: "var(--app-text-heading)",
  },
  priceCell: {
    color: "var(--app-text-heading)",
  },
  changeCell: {
    fontWeight: 400,
    "&.positive": {
      color: Color.success[600],
    },
    "&.negative": {
      color: Color.error[600],
    },
  },
  stateMessage: {
    padding: "40px 24px",
    textAlign: "center",
    color: "var(--app-text-muted)",
    "@media (max-width: 768px)": {
      padding: "30px 16px",
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "300px",
    "@media (max-width: 768px)": {
      minHeight: "250px",
    },
  },
});

const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

const formatChange = (change: number): string => {
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(2)}%`;
};

const formatDate = (date: string): string => {
  return dayjs(date).format("MMM YYYY");
};

// Custom dot component with label
interface CustomDotProps extends DotProps {
  payload?: LineChartData;
  value?: number | null;
  fill?: string;
  cx?: number;
  cy?: number;
  showLabel?: boolean;
}

const CustomDotWithLabel = (props: CustomDotProps) => {
  const { cx, cy, value, fill, showLabel = true } = props;

  if (
    value === null ||
    value === undefined ||
    cx === undefined ||
    cy === undefined
  ) {
    return null;
  }

  return (
    <g>
      <circle cx={cx} cy={cy} r={4} fill={fill} strokeWidth={2} />
      {showLabel && (
        <text
          x={cx - 25}
          y={cy + 5}
          textAnchor="middle"
          fill="var(--app-text-heading)"
          fontSize="11px"
          fontWeight={600}
          style={{ pointerEvents: "none" }}
        >
          ${typeof value === "number" ? value.toFixed(0) : ""}
        </text>
      )}
    </g>
  );
};

interface AmazonStockForecastProps {
  tabAccessToken?: string;
}

export const AmazonStockForecast = ({
  tabAccessToken,
}: AmazonStockForecastProps) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { symbol = "AMZN" } = useParams<{ symbol: string }>();

  const { data, isLoading, error } = useStockAnalysis(
    { symbol: symbol.toUpperCase(), tabAccessToken },
    { refetchOnWindowFocus: false },
  );

  const chartData = useMemo<LineChartData[]>(() => {
    if (!data?.data?.historicalPrice?.historical) return [];

    const historical = data.data.historicalPrice.historical;
    const priceTargets = data.data.priceTargetConsensus[0];

    if (!priceTargets) return [];

    // Sort historical data by date in ascending order (oldest to newest)
    const sortedHistorical = [...historical].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    // Show last 4 elements to display recent history
    const historicalSlice = sortedHistorical.slice(-4);

    // Calculate forecast date (single point) based on last historical date
    const lastHistoricalItem = historicalSlice[historicalSlice.length - 1];
    const lastDate = dayjs(lastHistoricalItem?.date);
    const forecastDate = lastDate.add(12, "month").format("YYYY-MM-DD");

    // Combine historical and forecast data
    const historicalData = historicalSlice.map((item) => ({
      date: formatDate(item.date),
      historical: item.close,
      high: undefined,
      average: undefined,
      low: undefined,
    }));

    // Single forecast point for all targets
    const forecastData = [
      {
        date: formatDate(forecastDate),
        historical: undefined,
        high: priceTargets.targetHigh,
        average: priceTargets.targetMedian,
        low: priceTargets.targetLow,
      },
    ];

    return [...historicalData, ...forecastData];
  }, [data]);

  interface TableRowData {
    key: string;
    metric: string;
    low: { price: number; change: number };
    average: { price: number; change: number };
    median: { price: number; change: number };
    high: { price: number; change: number };
  }

  const tableData = useMemo<TableRowData[]>(() => {
    if (!data?.data?.priceTargetConsensus?.[0]) return [];

    const priceTargets = data.data.priceTargetConsensus[0];
    const historical = data.data.historicalPrice?.historical || [];
    const currentPriceValue = historical[historical.length - 1]?.close || 0;

    const calculateChange = (targetPrice: number): number => {
      if (!currentPriceValue) return 0;
      return ((targetPrice - currentPriceValue) / currentPriceValue) * 100;
    };

    const low = {
      price: priceTargets.targetLow,
      change: calculateChange(priceTargets.targetLow),
    };
    const average = {
      price: priceTargets.targetMedian,
      change: calculateChange(priceTargets.targetMedian),
    };
    const median = {
      price: priceTargets.targetMedian,
      change: calculateChange(priceTargets.targetMedian),
    };
    const high = {
      price: priceTargets.targetHigh,
      change: calculateChange(priceTargets.targetHigh),
    };
    const predict = {
      price: priceTargets.targetConsensus,
      change: calculateChange(priceTargets.targetConsensus),
    };

    return [
      {
        key: "price",
        metric: t("pages.topHalal.info.stockForecast.price"),
        low,
        average,
        median,
        high,
        predict,
      },
      {
        key: "change",
        metric: t("pages.topHalal.info.stockForecast.change"),
        low,
        average,
        median,
        high,
        predict,
      },
    ];
  }, [data, t]);

  const columns: ColumnsType<TableRowData> = useMemo(
    () => [
      {
        title: t("pages.topHalal.info.stockForecast.target"),
        dataIndex: "metric",
        key: "metric",
        width: 80,
        fixed: "left" as const,
        render: (text: string) => (
          <span className={classes.metricCell}>{text}</span>
        ),
      },
      {
        title: t("pages.topHalal.info.stockForecast.low"),
        key: "low",
        width: 80,
        sorter: (a, b) => {
          const metric = a.metric;
          if (metric === t("pages.topHalal.info.stockForecast.price")) {
            return a.low.price - b.low.price;
          }
          return a.low.change - b.low.change;
        },
        render: (_: unknown, record: TableRowData) => {
          if (record.metric === t("pages.topHalal.info.stockForecast.price")) {
            return (
              <span className={classes.priceCell}>
                {formatPrice(record.low.price)}
              </span>
            );
          }
          return (
            <span
              className={`${classes.changeCell} ${
                record.low.change >= 0 ? "positive" : "negative"
              }`}
            >
              {formatChange(record.low.change)}
            </span>
          );
        },
      },
      {
        title: t("pages.topHalal.info.stockForecast.average"),
        key: "average",
        width: 90,
        sorter: (a, b) => {
          const metric = a.metric;
          if (metric === t("pages.topHalal.info.stockForecast.price")) {
            return a.average.price - b.average.price;
          }
          return a.average.change - b.average.change;
        },
        render: (_: unknown, record: TableRowData) => {
          if (record.metric === t("pages.topHalal.info.stockForecast.price")) {
            return (
              <span className={classes.priceCell}>
                {formatPrice(record.average.price)}
              </span>
            );
          }
          return (
            <span
              className={`${classes.changeCell} ${
                record.average.change >= 0 ? "positive" : "negative"
              }`}
            >
              {formatChange(record.average.change)}
            </span>
          );
        },
      },
      {
        title: t("pages.topHalal.info.stockForecast.median"),
        key: "median",
        width: 90,
        sorter: (a, b) => {
          const metric = a.metric;
          if (metric === t("pages.topHalal.info.stockForecast.price")) {
            return a.median.price - b.median.price;
          }
          return a.median.change - b.median.change;
        },
        render: (_: unknown, record: TableRowData) => {
          if (record.metric === t("pages.topHalal.info.stockForecast.price")) {
            return (
              <span className={classes.priceCell}>
                {formatPrice(record.median.price)}
              </span>
            );
          }
          return (
            <span
              className={`${classes.changeCell} ${
                record.median.change >= 0 ? "positive" : "negative"
              }`}
            >
              {formatChange(record.median.change)}
            </span>
          );
        },
      },
      {
        title: t("pages.topHalal.info.stockForecast.high"),
        key: "high",
        width: 90,
        sorter: (a, b) => {
          const metric = a.metric;
          if (metric === t("pages.topHalal.info.stockForecast.price")) {
            return a.high.price - b.high.price;
          }
          return a.high.change - b.high.change;
        },
        render: (_: unknown, record: TableRowData) => {
          if (record.metric === t("pages.topHalal.info.stockForecast.price")) {
            return (
              <span className={classes.priceCell}>
                {formatPrice(record.high.price)}
              </span>
            );
          }
          return (
            <span
              className={`${classes.changeCell} ${
                record.high.change >= 0 ? "positive" : "negative"
              }`}
            >
              {formatChange(record.high.change)}
            </span>
          );
        },
      },
    ],
    [classes.changeCell, classes.metricCell, classes.priceCell, t],
  );

  const displaySymbol = useMemo(() => {
    return symbol.toUpperCase();
  }, [symbol]);

  // Calculate Y-axis domain starting from minimum value - 20
  const yAxisDomain = useMemo(() => {
    if (!chartData.length) return undefined;

    const allValues: number[] = [];
    chartData.forEach((item) => {
      if (typeof item.historical === "number") {
        allValues.push(item.historical);
      }
      if (typeof item.high === "number") {
        allValues.push(item.high);
      }
      if (typeof item.average === "number") {
        allValues.push(item.average);
      }
      if (typeof item.low === "number") {
        allValues.push(item.low);
      }
    });

    if (allValues.length === 0) return undefined;

    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);

    // Start from min - 20, end at max + some padding
    return [minValue - 40, maxValue + (maxValue - minValue) * 0.1];
  }, [chartData]);

  if (isLoading) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>
          {t("pages.topHalal.info.stockForecast.title", { symbol: displaySymbol })}
        </h3>
        <div className={classes.loadingContainer}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>
          {t("pages.topHalal.info.stockForecast.title", { symbol: displaySymbol })}
        </h3>
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.stockForecast.failedLoad", {
            message: error.message,
          })}
        </div>
      </div>
    );
  }

  if (!data?.data || !tableData.length) {
    return (
      <div className={classes.container}>
        <h3 className={classes.title}>
          {t("pages.topHalal.info.stockForecast.title", { symbol: displaySymbol })}
        </h3>
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.stockForecast.noData")}
        </div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <div>
        <h3 className={classes.title}>
          {t("pages.topHalal.info.stockForecast.title", { symbol: displaySymbol })}
        </h3>

        <div className={classes.chartContainer}>
          <LineChart
            embedded
            data={chartData}
            series={[
              {
                dataKey: "historical",
                name: t("pages.topHalal.info.stockForecast.historical"),
                stroke: Color.brand.solid,
                strokeWidth: 3,
                dot: (props: CustomDotProps) => (
                  <CustomDotWithLabel
                    {...props}
                    value={
                      (props.payload as LineChartData)?.historical as
                        | number
                        | null
                    }
                    fill={Color.brand.solid}
                    showLabel={false}
                  />
                ),
                connectNulls: false,
              },
              {
                dataKey: "high",
                name: t("pages.topHalal.info.stockForecast.high"),
                stroke: Color.success[600],
                strokeWidth: 2,
                strokeDasharray: "5 5",
                dot: (props: CustomDotProps) => (
                  <CustomDotWithLabel
                    {...props}
                    value={
                      (props.payload as LineChartData)?.high as number | null
                    }
                    fill={Color.success[600]}
                    showLabel={!isMobile}
                  />
                ),
                connectNulls: false,
              },
              {
                dataKey: "average",
                name: t("pages.topHalal.info.stockForecast.average"),
                stroke: "var(--app-text-muted)",
                strokeWidth: 2,
                strokeDasharray: "5 5",
                dot: (props: CustomDotProps) => (
                  <CustomDotWithLabel
                    {...props}
                    value={
                      (props.payload as LineChartData)?.average as number | null
                    }
                    fill="var(--app-text-muted)"
                    showLabel={!isMobile}
                  />
                ),
                connectNulls: false,
              },
              {
                dataKey: "low",
                name: t("pages.topHalal.info.stockForecast.low"),
                stroke: Color.error[500],
                strokeWidth: 2,
                strokeDasharray: "5 5",
                dot: (props: CustomDotProps) => (
                  <CustomDotWithLabel
                    {...props}
                    value={
                      (props.payload as LineChartData)?.low as number | null
                    }
                    fill={Color.error[500]}
                    showLabel={!isMobile}
                  />
                ),
                connectNulls: false,
              },
            ]}
            xAxisKey="date"
            height={isMobile ? 350 : 300}
            tooltipFormatter={(value) =>
              typeof value === "number" ? `$${value.toFixed(2)}` : "N/A"
            }
            yAxisProps={{
              domain: yAxisDomain,
              tickFormatter: (value: number) => Math.round(value).toString(),
            }}
            legendProps={{
              align: "center",
              verticalAlign: "bottom",
              wrapperStyle: { paddingTop: 16, color: "var(--app-text-muted)" },
            }}
          />
        </div>

        <div className={classes.tableContainer}>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={false}
            scroll={isMobile ? { x: 300 } : undefined}
          />
        </div>
      </div>
      <ForecastDescription tabAccessToken={tabAccessToken} />
    </div>
  );
};
