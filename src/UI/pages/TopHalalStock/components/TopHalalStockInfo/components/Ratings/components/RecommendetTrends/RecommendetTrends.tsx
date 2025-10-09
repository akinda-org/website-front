import React from "react";
import type { ColumnsType } from "antd/es/table";
import { Select } from "antd";
import { createUseStyles } from "react-jss";
import { DownOutlined } from "@ant-design/icons";
import { Color } from "../../../../../../../../../assets/colors";
import Table from "../../../../../../../../components/CustomAntdComponents/Table";
import { StackedBarChart } from "../../../../../../../../components/Charts";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "32px",
    alignItems: "flex-start",
  },
  leftSection: {
    padding: "24px",
  },
  rightSection: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  controlsContainer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginBottom: "16px",
  },
  select: {
    minWidth: "120px",
    "& .ant-select-selector": {
      borderRadius: "8px",
      border: `1px solid ${Color.border.secondary}`,
    },
  },
  chartContainer: {
    marginBottom: "24px",
  },
  tableContainer: {
    "& .ant-table": {
      border: `1px solid ${Color.border.secondary}`,
      borderRadius: "8px",
    },
  },
  ratingValue: {
    color: "#6B7280",
    fontWeight: "500",
    textAlign: "center",
  },
  analystRatingsTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  analystRatingsText: {
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "20px",
    margin: "0",
  },
});

// Mock data for recommendation trends
const recommendationData = [
  { month: "Jan", strongBuy: 24, buy: 19 },
  { month: "Feb", strongBuy: 24, buy: 19 },
  { month: "Mar", strongBuy: 24, buy: 19 },
  { month: "Apr", strongBuy: 24, buy: 20 },
  { month: "May", strongBuy: 23, buy: 20 },
  { month: "Jun", strongBuy: 23, buy: 20 },
  { month: "Jul", strongBuy: 24, buy: 19 },
  { month: "Aug", strongBuy: 24, buy: 19 },
  { month: "Sep", strongBuy: 24, buy: 20 },
  { month: "Oct", strongBuy: 23, buy: 20 },
  { month: "Nov", strongBuy: 23, buy: 20 },
  { month: "Dec", strongBuy: 24, buy: 19 },
];

// Mock data for recommendation trends table
const recommendationTableData = [
  {
    key: "1",
    rating: "Strong Buy",
    jan25: 24,
    feb25: 24,
    mar25: 24,
    apr25: 24,
    may25: 23,
    jun25: 23,
  },
  {
    key: "2",
    rating: "Buy",
    jan25: 19,
    feb25: 19,
    mar25: 19,
    apr25: 20,
    may25: 20,
    jun25: 20,
  },
  {
    key: "3",
    rating: "Hold",
    jan25: 1,
    feb25: 1,
    mar25: 1,
    apr25: 1,
    may25: 1,
    jun25: 1,
  },
  {
    key: "4",
    rating: "Sell",
    jan25: 0,
    feb25: 0,
    mar25: 0,
    apr25: 0,
    may25: 0,
    jun25: 0,
  },
  {
    key: "5",
    rating: "Strong Sell",
    jan25: 0,
    feb25: 0,
    mar25: 0,
    apr25: 0,
    may25: 0,
    jun25: 0,
  },
  {
    key: "6",
    rating: "Total",
    jan25: 44,
    feb25: 44,
    mar25: 44,
    apr25: 45,
    may25: 44,
    jun25: 44,
  },
];

const stackedBarSeries = [
  {
    dataKey: "strongBuy",
    name: "Strong Buy",
    fill: "#8B5CF6",
    radius: [0, 0, 0, 0] as [number, number, number, number],
  },
  {
    dataKey: "buy",
    name: "Buy",
    fill: "#D1D5DB",
    radius: [0, 0, 0, 0] as [number, number, number, number],
  },
];

export const RecommendetTrends = () => {
  const classes = useStyles();
  const [chartType, setChartType] = React.useState("Bar Chart");
  const [timeRange, setTimeRange] = React.useState("1 year");

  const columns: ColumnsType<(typeof recommendationTableData)[0]> = [
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      width: 120,
      sorter: (a, b) => a.rating.localeCompare(b.rating),
      render: (text: string) => (
        <span className={classes.ratingValue}>{text}</span>
      ),
    },
    {
      title: "Jan 25",
      dataIndex: "jan25",
      key: "jan25",
      width: 80,
      sorter: (a, b) => a.jan25 - b.jan25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
    {
      title: "Feb 25",
      dataIndex: "feb25",
      key: "feb25",
      width: 80,
      sorter: (a, b) => a.feb25 - b.feb25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
    {
      title: "Mar 25",
      dataIndex: "mar25",
      key: "mar25",
      width: 80,
      sorter: (a, b) => a.mar25 - b.mar25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
    {
      title: "Apr 25",
      dataIndex: "apr25",
      key: "apr25",
      width: 80,
      sorter: (
        a: (typeof recommendationTableData)[0],
        b: (typeof recommendationTableData)[0]
      ) => a.apr25 - b.apr25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
    {
      title: "May 25",
      dataIndex: "may25",
      key: "may25",
      width: 80,
      sorter: (a, b) => a.may25 - b.may25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
    {
      title: "Jun 25",
      dataIndex: "jun25",
      key: "jun25",
      width: 80,
      sorter: (a, b) => a.jun25 - b.jun25,
      render: (value: number) => (
        <span className={classes.ratingValue}>{value}</span>
      ),
    },
  ];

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

        <div className={classes.chartContainer}>
          <StackedBarChart
            data={recommendationData}
            series={stackedBarSeries}
            xAxisKey="month"
            height={250}
            showLegend={false}
          />
        </div>

        <div className={classes.tableContainer}>
          <Table
            columns={columns}
            dataSource={recommendationTableData}
            pagination={false}
            bordered
            scroll={{ x: 600 }}
            size="middle"
          />
        </div>
      </div>

      <div className={classes.rightSection}>
        <h3 className={classes.analystRatingsTitle}>Analyst Ratings</h3>

        <p className={classes.analystRatingsText}>
          The average analyst rating for Amazon stock is "Strong Buy". This
          means that analysts believe this stock is likely to perform very well
          in the near future and significantly outperform the market.
        </p>
      </div>
    </div>
  );
};
