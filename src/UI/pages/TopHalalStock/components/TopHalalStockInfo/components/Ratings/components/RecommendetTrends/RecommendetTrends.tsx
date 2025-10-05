import { useState } from "react";
import { Table, Dropdown } from "antd";
import { DownOutlined } from "@ant-design/icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { createUseStyles } from "react-jss";
import classNames from "classnames";
import { Color } from "../../../../../../../../../assets/colors";
import styles from "./RecommendetTrends.module.css";

const useStyles = createUseStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    alignItems: "flex-start",
    padding: "0 32px",
    width: "100%",
    height: "100%",
  },
  metricGroup: {
    display: "flex",
    gap: "24px",
    alignItems: "flex-start",
    width: "100%",
    height: "100%",
  },
  leftPanel: {
    flex: 1,
    backgroundColor: "white",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: "12px",
    padding: "20px",
    minWidth: "320px",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginBottom: "24px",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "100%",
  },
  title: {
    flex: 1,
    fontSize: "24px",
    fontWeight: 600,
    lineHeight: "32px",
    color: "#181d27",
    margin: 0,
  },
  dropdownContainer: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  dropdownButton: {
    backgroundColor: "white",
    border: `1px solid ${Color.border.primary}`,
    borderRadius: "8px",
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: Color.text.secondary["700"],
    boxShadow:
      "0px 0px 0px 1px inset rgba(10,13,18,0.18), 0px -2px 0px 0px inset rgba(10,13,18,0.05)",
    "&:hover": {
      borderColor: Color.brand.solid,
      color: Color.brand.solid,
    },
  },
  dropdownIcon: {
    fontSize: "12px",
    color: Color.text.quaternary["500"],
  },
  chartContainer: {
    height: "300px",
    marginBottom: "24px",
    position: "relative",
  },
  yAxis: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: "27px",
    width: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    paddingTop: "6px",
    paddingBottom: "6px",
  },
  yAxisLine: {
    height: "1px",
    backgroundColor: "#F5F5F5",
    width: "100%",
    margin: "8px 0",
  },
  xAxis: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingLeft: "24px",
    paddingRight: 0,
    marginTop: "auto",
    fontSize: "12px",
    lineHeight: "18px",
    color: Color.text.tertiary["600"],
    fontWeight: 400,
    textAlign: "center",
  },
  chartArea: {
    marginLeft: "24px",
    height: "calc(100% - 27px)",
    position: "relative",
  },
  tableContainer: {
    backgroundColor: "white",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: "12px",
    overflow: "hidden",
  },
  tableHeader: {
    backgroundColor: "white",
    borderBottom: `1px solid ${Color.border.secondary}`,
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  tableHeaderText: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
    color: Color.text.quaternary["500"],
  },
  tableCell: {
    borderBottom: `1px solid ${Color.border.secondary}`,
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    fontSize: "14px",
    lineHeight: "20px",
  },
  tableCellLabel: {
    fontWeight: 500,
    color: "#181d27",
  },
  tableCellValue: {
    fontWeight: 400,
    color: Color.text.tertiary["600"],
  },
  tableCellTotal: {
    fontWeight: 500,
    color: "#181d27",
  },
  divider: {
    width: "1px",
    height: "570px",
    backgroundColor: Color.border.secondary,
    flexShrink: 0,
  },
  rightPanel: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    alignItems: "center",
    flexShrink: 0,
    width: "300px",
  },
  aboutSection: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    alignItems: "flex-start",
    width: "100%",
  },
  aboutTitle: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  aboutDescription: {
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: Color.text.tertiary["600"],
    margin: 0,
  },
});

// Sample data for the chart
const chartData = [
  { month: "Jan", strongBuy: 24, buy: 19, hold: 1, sell: 0, strongSell: 0 },
  { month: "Feb", strongBuy: 24, buy: 19, hold: 1, sell: 0, strongSell: 0 },
  { month: "Mar", strongBuy: 24, buy: 19, hold: 1, sell: 0, strongSell: 0 },
  { month: "Apr", strongBuy: 24, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "May", strongBuy: 23, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "Jun", strongBuy: 23, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "Jul", strongBuy: 24, buy: 19, hold: 1, sell: 0, strongSell: 0 },
  { month: "Aug", strongBuy: 24, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "Sep", strongBuy: 24, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "Oct", strongBuy: 24, buy: 19, hold: 1, sell: 0, strongSell: 0 },
  { month: "Nov", strongBuy: 23, buy: 20, hold: 1, sell: 0, strongSell: 0 },
  { month: "Dec", strongBuy: 24, buy: 20, hold: 1, sell: 0, strongSell: 0 },
];

// Table data
const tableData = [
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
    rating: "Total:",
    jan25: 44,
    feb25: 44,
    mar25: 44,
    apr25: 45,
    may25: 44,
    jun25: 44,
  },
];

export const RecommendetTrends = () => {
  const classes = useStyles();
  const [chartType, setChartType] = useState("Bar Chart");
  const [timePeriod, setTimePeriod] = useState("1 year");

  const columns = [
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Rating</span>
        </div>
      ),
      dataIndex: "rating",
      key: "rating",
      render: (text: string) => (
        <div className={classNames(classes.tableCell, classes.tableCellLabel)}>
          {text}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Jan 25</span>
        </div>
      ),
      dataIndex: "jan25",
      key: "jan25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Feb 25</span>
        </div>
      ),
      dataIndex: "feb25",
      key: "feb25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Mar 25</span>
        </div>
      ),
      dataIndex: "mar25",
      key: "mar25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Apr 25</span>
        </div>
      ),
      dataIndex: "apr25",
      key: "apr25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>May 25</span>
        </div>
      ),
      dataIndex: "may25",
      key: "may25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
    {
      title: (
        <div className={classes.tableHeader}>
          <span className={classes.tableHeaderText}>Jun 25</span>
        </div>
      ),
      dataIndex: "jun25",
      key: "jun25",
      render: (value: number, record: any) => (
        <div
          className={classNames(classes.tableCell, {
            [classes.tableCellValue]: record.key !== "6",
            [classes.tableCellTotal]: record.key === "6",
          })}
        >
          {value}
        </div>
      ),
    },
  ];

  const chartTypeMenu = {
    items: [
      { key: "bar", label: "Bar Chart" },
      { key: "line", label: "Line Chart" },
      { key: "area", label: "Area Chart" },
    ],
    onClick: ({ key }: { key: string }) => {
      const item = chartTypeMenu.items.find((item) => item.key === key);
      if (item) setChartType(item.label);
    },
  };

  const timePeriodMenu = {
    items: [
      { key: "1y", label: "1 year" },
      { key: "6m", label: "6 months" },
      { key: "3m", label: "3 months" },
      { key: "1m", label: "1 month" },
    ],
    onClick: ({ key }: { key: string }) => {
      const item = timePeriodMenu.items.find((item) => item.key === key);
      if (item) setTimePeriod(item.label);
    },
  };

  return (
    <div className={classes.container}>
      <div className={classes.metricGroup}>
        <div className={classes.leftPanel}>
          <div className={classes.header}>
            <div className={classes.titleRow}>
              <h2 className={classes.title}>Recommendation Trends</h2>
              <div className={classes.dropdownContainer}>
                <Dropdown menu={chartTypeMenu} trigger={["click"]}>
                  <button className={classes.dropdownButton}>
                    <span>{chartType}</span>
                    <DownOutlined className={classes.dropdownIcon} />
                  </button>
                </Dropdown>
                <Dropdown menu={timePeriodMenu} trigger={["click"]}>
                  <button className={classes.dropdownButton}>
                    <span>{timePeriod}</span>
                    <DownOutlined className={classes.dropdownIcon} />
                  </button>
                </Dropdown>
              </div>
            </div>
          </div>

          <div className={classes.chartContainer}>
            <div className={classes.yAxis}>
              <div className={classes.yAxisLine} />
              <div className={classes.yAxisLine} />
              <div className={classes.yAxisLine} />
              <div className={classes.yAxisLine} />
              <div className={classes.yAxisLine} />
              <div className={classes.yAxisLine} />
            </div>

            <div className={classes.chartArea}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: Color.text.tertiary["600"] }}
                  />
                  <YAxis hide />
                  <Bar
                    dataKey="strongBuy"
                    stackId="a"
                    fill="#4ca30d"
                    radius={[0, 0, 4, 4]}
                  />
                  <Bar dataKey="buy" stackId="a" fill="#079455" />
                  <Bar dataKey="hold" stackId="a" fill="#f79009" />
                  <Bar dataKey="sell" stackId="a" fill="#f04438" />
                  <Bar
                    dataKey="strongSell"
                    stackId="a"
                    fill="#d92d20"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className={classes.xAxis}>
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep</span>
              <span>Oct</span>
              <span>Nov</span>
              <span>Dec</span>
            </div>
          </div>

          <div className={classes.tableContainer}>
            <Table
              columns={columns}
              dataSource={tableData}
              pagination={false}
              showHeader={false}
              className={styles.recommendetTable}
            />
          </div>
        </div>

        <div className={classes.divider} />

        <div className={classes.rightPanel}>
          <div className={classes.aboutSection}>
            <h3 className={classes.aboutTitle}>Analyst Ratings</h3>
            <p className={classes.aboutDescription}>
              The average analyst rating for Amazon stock is "Strong Buy". This
              means that analysts believe this stock is likely to perform very
              well in the near future and significantly outperform the market.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
