import React from "react";
import dayjs from "dayjs";
import type { ColumnsType } from "antd/es/table";
import { Select } from "antd";
import { createUseStyles } from "react-jss";
import { DownOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import Table from "../../../../../../../../components/CustomAntdComponents/Table";
import {
  StackedBarChart,
  type StackedBarData,
  type StackedBarSeries,
  LineChart,
  type LineChartData,
  type LineChartSeries,
} from "../../../../../../../../components/Charts";
import type { AnalystRatingItem } from "../../../../../../../../../api/services/financial-integration.type";
import {
  useAnalystRating,
  useAnalystRatingDescription,
} from "../../../../../../../../../api/services/financial-integration.hooks";
import { useIsMobile } from "../../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    padding: "24px",
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: "32px",
    alignItems: "flex-start",
    "@media (max-width: 1400px)": {
      gridTemplateColumns: "1fr",
    },
  },
  leftSection: {
    padding: "0 24px",
    borderRight: "1px solid var(--app-border)",
    "@media (max-width: 1400px)": {
      padding: "16px",
      width: "100%",
      borderRight: `none`,
    },
  },
  rightSection: {
    paddingRight: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    maxWidth: "315px",
    "@media (max-width: 1400px)": {
      padding: "16px",
      maxWidth: "100%",
      borderTop: "1px solid var(--app-border)",
    },
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: "0 0 16px 0",
    "@media (max-width: 1400px)": {
      fontSize: "16px",
      margin: "0 0 12px 0",
    },
  },
  controlsContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginBottom: "16px",
    "@media (max-width: 1400px)": {
      flexDirection: "column",
      justifyContent: "stretch",
      gap: "8px",
      marginBottom: "12px",
    },
  },
  select: {
    minWidth: "120px",
    "& .ant-select-selector": {
      borderRadius: "8px",
      border: "1px solid var(--app-border)",
      backgroundColor: "var(--app-surface) !important",
      color: "var(--app-text-heading) !important",
    },
    "@media (max-width: 1400px)": {
      minWidth: "100%",
      width: "100%",
    },
  },
  chartContainer: {
    marginBottom: "24px",
    "@media (max-width: 1400px)": {
      marginBottom: "16px",
      overflowX: "auto",
    },
  },
  tableContainer: {
    "& .ant-table": {
      border: "1px solid var(--app-border)",
      borderRadius: "8px",
    },
    "@media (max-width: 1400px)": {
      overflowX: "auto",
    },
  },
  ratingValue: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    textAlign: "center",
  },
  analystRatingsTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "var(--app-text-heading)",
    margin: "0 0 16px 0",
    "@media (max-width: 1400px)": {
      fontSize: "14px",
      margin: "0 0 12px 0",
    },
  },
  analystRatingsText: {
    fontSize: "14px",
    color: "var(--app-text-heading)",
    lineHeight: "20px",
    margin: "0",
    "@media (max-width: 1400px)": {
      fontSize: "12px",
      lineHeight: "18px",
    },
  },
  ratingColumnHeader: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
});

const TIME_RANGE_MONTHS: Record<string, number> = {
  "1 year": 12,
  "2 years": 24,
  "5 years": 60,
};

const STACKED_BAR_SERIES: StackedBarSeries[] = [
  {
    dataKey: "strongBuy",
    name: "Total",
    fill: "#8B5CF6",
    radius: [0, 0, 0, 0],
  },
  {
    dataKey: "buy",
    name: "Buy + Srong Buy",
    fill: "#D1D5DB",
    radius: [0, 0, 0, 0],
  },
];

const LINE_CHART_SERIES: LineChartSeries[] = [
  {
    dataKey: "strongBuy",
    name: "Total",
    stroke: "#8B5CF6",
    strokeWidth: 3,
  },
  {
    dataKey: "buy",
    name: "Buy + Strong Buy",
    stroke: "#6366F1",
    strokeWidth: 3,
  },
];

const formatMonthLabel = (dateString: string, timeRange?: string): string => {
  const parsed = dayjs(dateString);
  if (!parsed.isValid()) {
    return dateString;
  }

  // For 2-5 years, show month and full year (e.g., "Jan 2025")
  if (timeRange === "2 years" || timeRange === "5 years") {
    return parsed.format("MMM YYYY");
  }

  // For 1 year, show month and short year (e.g., "Jan 25")
  return parsed.format("MMM YY");
};

const sortByDateAsc = (a: AnalystRatingItem, b: AnalystRatingItem) =>
  dayjs(a.date).valueOf() - dayjs(b.date).valueOf();

const createChartData = (
  data: AnalystRatingItem[],
  timeRange: string,
): StackedBarData[] => {
  return data.map((item) => ({
    month: formatMonthLabel(item.date, timeRange),
    strongBuy:
      item.analystRatingsStrongBuy +
      item.analystRatingsBuy +
      item.analystRatingsHold +
      item.analystRatingsSell +
      item.analystRatingsStrongSell,
    buy: item.analystRatingsBuy + item.analystRatingsStrongBuy,
  }));
};

interface TableRow {
  key: string;
  rating: string;
  [month: string]: string | number;
}

const TABLE_RATINGS = [
  {
    key: "strongBuy",
    label: "Strong Buy",
    accessor: (item: AnalystRatingItem) => item.analystRatingsStrongBuy,
  },
  {
    key: "buy",
    label: "Buy",
    accessor: (item: AnalystRatingItem) => item.analystRatingsBuy,
  },
  {
    key: "hold",
    label: "Hold",
    accessor: (item: AnalystRatingItem) => item.analystRatingsHold,
  },
  {
    key: "sell",
    label: "Sell",
    accessor: (item: AnalystRatingItem) => item.analystRatingsSell,
  },
  {
    key: "strongSell",
    label: "Strong Sell",
    accessor: (item: AnalystRatingItem) => item.analystRatingsStrongSell,
  },
];

const buildTableData = (
  _data: AnalystRatingItem[], // ignore unused warning as requested
  monthLabels: string[],
  monthToItem: Record<string, AnalystRatingItem>,
): TableRow[] => {
  const rows: TableRow[] = TABLE_RATINGS.map(({ key, label, accessor }) => {
    const row: TableRow = {
      key,
      rating: label,
    };

    monthLabels.forEach((labelKey) => {
      const item = monthToItem[labelKey];
      row[labelKey] = item ? accessor(item) : "-";
    });

    return row;
  });

  const totalsRow: TableRow = {
    key: "total",
    rating: "Total",
  };

  monthLabels.forEach((labelKey) => {
    const item = monthToItem[labelKey];
    if (!item) {
      totalsRow[labelKey] = "-";
    } else {
      totalsRow[labelKey] =
        item.analystRatingsStrongBuy +
        item.analystRatingsBuy +
        item.analystRatingsHold +
        item.analystRatingsSell +
        item.analystRatingsStrongSell;
    }
  });

  rows.push(totalsRow);
  return rows;
};

interface RecommendetTrendsProps {
  tabAccessToken?: string;
}

export const RecommendetTrends = ({
  tabAccessToken,
}: RecommendetTrendsProps) => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const [chartType, setChartType] = React.useState("Bar Chart");
  const [timeRange, setTimeRange] = React.useState("1 year");
  const { symbol } = useParams<{ symbol: string }>();

  const { data, isLoading, error } = useAnalystRating({
    symbol: symbol ?? "",
    tabAccessToken,
  });

  const {
    data: ratingDescriptionData,
    isLoading: isRatingDescriptionLoading,
    error: ratingDescriptionError,
  } = useAnalystRatingDescription({
    symbol: symbol ?? "",
    tabAccessToken,
  });

  const sortedData = React.useMemo(() => {
    if (!data?.data || !Array.isArray(data.data)) {
      return [] as AnalystRatingItem[];
    }

    return [...data.data].sort(sortByDateAsc);
  }, [data]);

  const monthsLimit =
    TIME_RANGE_MONTHS[timeRange] ?? TIME_RANGE_MONTHS["1 year"];

  const limitedData = React.useMemo(() => {
    if (sortedData.length === 0) {
      return [] as AnalystRatingItem[];
    }

    const startIndex = Math.max(sortedData.length - monthsLimit, 0);
    return sortedData.slice(startIndex);
  }, [monthsLimit, sortedData]);

  const chartData = React.useMemo(
    () => createChartData(limitedData, timeRange),
    [limitedData, timeRange],
  );

  const latestSixMonthsData = React.useMemo(() => {
    if (limitedData.length === 0) {
      return [] as AnalystRatingItem[];
    }
    const startIndex = Math.max(limitedData.length - 6, 0);
    return limitedData.slice(startIndex);
  }, [limitedData]);

  const tableMonthLabels = React.useMemo(() => {
    return latestSixMonthsData.map((item) => formatMonthLabel(item.date));
  }, [latestSixMonthsData]);

  const monthLabelToData = React.useMemo(() => {
    const map: Record<string, AnalystRatingItem> = {};
    latestSixMonthsData.forEach((item) => {
      map[formatMonthLabel(item.date)] = item;
    });
    return map;
  }, [latestSixMonthsData]);

  const tableData = React.useMemo(
    () =>
      buildTableData(latestSixMonthsData, tableMonthLabels, monthLabelToData),
    [latestSixMonthsData, monthLabelToData, tableMonthLabels],
  );

  const columns: ColumnsType<TableRow> = React.useMemo(() => {
    const baseColumn = {
      title: "Rating",
      dataIndex: "rating" as const,
      key: "rating",
      width: 120,
      sorter: (a: TableRow, b: TableRow) => a.rating.localeCompare(b.rating),
      render: (text: string) => (
        <span className={classes.ratingColumnHeader}>{text}</span>
      ),
    };

    const dynamicColumns = tableMonthLabels.map((labelKey) => ({
      title: labelKey,
      dataIndex: labelKey,
      key: labelKey,
      width: 80,
      render: (value: number | string) => (
        <span
          className={classes.ratingValue}
          style={
            labelKey === "total" ? { fontWeight: 600 } : undefined
          }
        >
          {value}
        </span>
      ),
    }));

    return [baseColumn, ...dynamicColumns];
  }, [classes.ratingColumnHeader, classes.ratingValue, tableMonthLabels]);

  const renderContent = () => {
    if (isLoading) {
      return <div className={classes.ratingValue}>Loading analyst data...</div>;
    }

    if (error) {
      return (
        <div className={classes.ratingValue}>
          Error loading analyst data: {error.message}
        </div>
      );
    }

    if (chartData.length === 0 || tableMonthLabels.length === 0) {
      return (
        <div className={classes.ratingValue}>No analyst data available.</div>
      );
    }

    return (
      <>
        <div className={classes.chartContainer}>
          {chartType === "Line Chart" ? (
            <LineChart
              embedded
              data={chartData as LineChartData[]}
              series={LINE_CHART_SERIES}
              xAxisKey="month"
              height={250}
              legendProps={{
                align: "center",
                verticalAlign: "bottom",
                wrapperStyle: { paddingTop: 16 },
              }}
              tooltipFormatter={(value) =>
                typeof value === "number" ? value.toString() : `${value}`
              }
            />
          ) : (
            <StackedBarChart
              embedded
              data={chartData}
              series={STACKED_BAR_SERIES}
              xAxisKey="month"
              height={250}
              showLegend={false}
            />
          )}
        </div>

        <div className={classes.tableContainer}>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={false}
            bordered
            scroll={{ x: isMobile ? 200 : 600 }}
            size="middle"
          />
        </div>
      </>
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.leftSection}>
        <h3 className={classes.title}>Recommendation Trends</h3>

        <div className={classes.controlsContainer}>
          <Select
            className={classes.select}
            value={chartType}
            onChange={setChartType}
            suffixIcon={<DownOutlined />}
            options={[
              { label: "Bar Chart", value: "Bar Chart" },
              { label: "Line Chart", value: "Line Chart" },
            ]}
          />
          <Select
            className={classes.select}
            value={timeRange}
            onChange={setTimeRange}
            suffixIcon={<DownOutlined />}
            options={[
              { label: "1 year", value: "1 year" },
              { label: "2 years", value: "2 years" },
              { label: "5 years", value: "5 years" },
            ]}
          />
        </div>

        {renderContent()}
      </div>

      <div className={classes.rightSection}>
        <h3 className={classes.analystRatingsTitle}>Analyst Ratings</h3>

        {isRatingDescriptionLoading ? (
          <p className={classes.analystRatingsText}>
            Loading analyst rating...
          </p>
        ) : ratingDescriptionError ? (
          <p className={classes.analystRatingsText}>
            Unable to load analyst rating description.
          </p>
        ) : ratingDescriptionData?.data ? (
          <p className={classes.analystRatingsText}>
            {ratingDescriptionData.data.fullText ||
              ratingDescriptionData.data.firstSentence ||
              `The average analyst rating for ${
                ratingDescriptionData.data.tickerName || symbol
              } stock is "${
                ratingDescriptionData.data.avgRatingLabel ||
                ratingDescriptionData.data.consensusLabel
              }".`}
          </p>
        ) : (
          <p className={classes.analystRatingsText}>
            No analyst rating description available.
          </p>
        )}
      </div>
    </div>
  );
};
