import React from "react";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { Segmented } from "antd";
import { LockOutlined } from "@ant-design/icons";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ForecastLineChart } from "../../../../../../../components/Charts/LineChart";
import { GaugeChart } from "../../../../../../../components/Charts/GaugeChart";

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
    marginBottom: "32px",
  },
  leftSection: {
    padding: "24px",
  },
  rightSection: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  filterButtons: {
    marginBottom: "24px",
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
  priceValue: {
    color: "#6B7280",
    fontWeight: "500",
  },
  changePositive: {
    color: "#10B981",
    fontWeight: "500",
  },
  changeNegative: {
    color: "#EF4444",
    fontWeight: "500",
  },
  summaryTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  summaryText: {
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "20px",
    margin: "0 0 16px 0",
  },
  priceTarget: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  priceTargetValue: {
    color: "#10B981",
  },
  gaugeContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  consensusLabel: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#181d27",
    margin: "0",
  },
  consensusValue: {
    color: "#10B981",
  },
});

// Mock data for stock forecast
const forecastData = [
  { date: "Oct 2024", historical: 280 },
  { date: "Nov 2024", historical: 285 },
  { date: "Dec 2024", historical: 290 },
  { date: "Jan 2025", historical: 295 },
  { date: "Feb 2025", historical: 300 },
  { date: "Mar 2025", historical: 305 },
  { date: "Apr 2025", historical: 310 },
  { date: "May 2025", historical: 315 },
  { date: "Jun 2025", historical: 320 },
  { date: "Jul 2025", historical: 320, high: 320, average: 247, low: 195 },
  { date: "Aug 2025", high: 315, average: 247, low: 200 },
  { date: "Sep 2025", high: 310, average: 247, low: 205 },
  { date: "Oct 2025", high: 305, average: 247, low: 210 },
  { date: "Nov 2025", high: 300, average: 247, low: 215 },
  { date: "Dec 2025", high: 295, average: 247, low: 220 },
  { date: "Jan 2026", high: 290, average: 247, low: 225 },
  { date: "Feb 2026", high: 285, average: 247, low: 230 },
  { date: "Mar 2026", high: 280, average: 247, low: 235 },
  { date: "Apr 2026", high: 275, average: 247, low: 240 },
  { date: "May 2026", high: 270, average: 247, low: 245 },
  { date: "Jun 2026", high: 265, average: 247, low: 250 },
  { date: "Jul 2026", high: 305, average: 247, low: 195 },
];

// Mock data for forecast table
const forecastTableData = [
  {
    key: "1",
    target: "Price",
    low: "$195",
    average: "$247.59",
    median: "$248",
    high: "$305",
  },
  {
    key: "2",
    target: "Change",
    low: "-6.23%",
    average: "+19.06%",
    median: "+19.26%",
    high: "+46.67%",
  },
];

export const AmazonStockForecast = () => {
  const classes = useStyles();
  const [selectedFilter, setSelectedFilter] = React.useState("All analysts");

  const columns: ColumnType<(typeof forecastTableData)[0]>[] = [
    {
      title: "Target",
      dataIndex: "target",
      key: "target",
      width: 120,
      sorter: (a, b) => a.target.localeCompare(b.target),
      render: (text: string) => (
        <span className={classes.priceValue}>{text}</span>
      ),
    },
    {
      title: "Low",
      dataIndex: "low",
      key: "low",
      width: 100,
      sorter: (a, b) => {
        const aVal = parseFloat(a.low.replace(/[$%]/g, ""));
        const bVal = parseFloat(b.low.replace(/[$%]/g, ""));
        return aVal - bVal;
      },
      render: (text: string) => {
        const isPositive = text.includes("+");
        const changeClass = isPositive
          ? classes.changePositive
          : classes.changeNegative;
        return <span className={changeClass}>{text}</span>;
      },
    },
    {
      title: "Average",
      dataIndex: "average",
      key: "average",
      width: 120,
      sorter: (a, b) => {
        const aVal = parseFloat(a.average.replace(/[$%]/g, ""));
        const bVal = parseFloat(b.average.replace(/[$%]/g, ""));
        return aVal - bVal;
      },
      render: (text: string) => {
        const isPositive = text.includes("+");
        const changeClass = isPositive
          ? classes.changePositive
          : classes.changeNegative;
        return <span className={changeClass}>{text}</span>;
      },
    },
    {
      title: "Median",
      dataIndex: "median",
      key: "median",
      width: 120,
      sorter: (a, b) => {
        const aVal = parseFloat(a.median.replace(/[$%]/g, ""));
        const bVal = parseFloat(b.median.replace(/[$%]/g, ""));
        return aVal - bVal;
      },
      render: (text: string) => {
        const isPositive = text.includes("+");
        const changeClass = isPositive
          ? classes.changePositive
          : classes.changeNegative;
        return <span className={changeClass}>{text}</span>;
      },
    },
    {
      title: "High",
      dataIndex: "high",
      key: "high",
      width: 100,
      sorter: (a, b) => {
        const aVal = parseFloat(a.high.replace(/[$%]/g, ""));
        const bVal = parseFloat(b.high.replace(/[$%]/g, ""));
        return aVal - bVal;
      },
      render: (text: string) => {
        const isPositive = text.includes("+");
        const changeClass = isPositive
          ? classes.changePositive
          : classes.changeNegative;
        return <span className={changeClass}>{text}</span>;
      },
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.leftSection}>
        <h3 className={classes.title}>Amazon Stock Forecast</h3>

        <div className={classes.filterButtons}>
          <Segmented
            options={[
              { label: "All analysts", value: "All analysts" },
              {
                label: (
                  <span>
                    Top analysts{" "}
                    <LockOutlined style={{ marginLeft: 4, fontSize: 12 }} />
                  </span>
                ),
                value: "Top analysts",
              },
            ]}
            value={selectedFilter}
            onChange={(value) => setSelectedFilter(value as string)}
          />
        </div>

        <div className={classes.chartContainer}>
          <ForecastLineChart data={forecastData} height={300} />
        </div>

        <div className={classes.tableContainer}>
          <Table
            columns={columns}
            dataSource={forecastTableData}
            pagination={false}
            bordered
            scroll={{ x: 600 }}
            size="middle"
          />
        </div>
      </div>

      <div className={classes.rightSection}>
        <h3 className={classes.summaryTitle}>Stock Price Forecast</h3>

        <p className={classes.summaryText}>
          According to 44 professional analysts, the 12-month price target for
          Amazon stock ranges from a low of $195 to a high of $305. The average
          analyst price target of $247.59 forecasts a 19.06% increase in the
          stock price over the next year.
        </p>

        <div className={classes.priceTarget}>
          Price Target:{" "}
          <span className={classes.priceTargetValue}>$247.59 (+19.06%)</span>
        </div>

        <div className={classes.gaugeContainer}>
          <GaugeChart
            value={75}
            label="Strong buy"
            number="21"
            color="#10B981"
          />

          <div className={classes.consensusLabel}>
            Analyst Consensus:{" "}
            <span className={classes.consensusValue}>Strong Buy</span>
          </div>
        </div>
      </div>
    </div>
  );
};
