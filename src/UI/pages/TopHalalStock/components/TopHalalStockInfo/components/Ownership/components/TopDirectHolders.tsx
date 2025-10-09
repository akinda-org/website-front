import React from "react";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: "32px",
    alignItems: "flex-start",
  },
  tableContainer: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 16px 0",
  },
  chartContainer: {
    padding: "20px 24px 16px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "24px",
    alignSelf: "center",
  },
  holderName: {
    color: "#6B7280",
    fontWeight: "500",
  },
  position: {
    color: "#6B7280",
    fontWeight: "500",
  },
  shares: {
    color: "#6B7280",
    fontWeight: "500",
  },
  reportDate: {
    color: "#6B7280",
    fontWeight: "500",
  },
  disclaimer: {
    gridColumn: "1 / -1",
    padding: "16px 24px",
    borderTop: `1px solid ${Color.border.secondary}`,
    fontSize: "12px",
    color: "#6B7280",
    lineHeight: "18px",
  },
  disclaimerLink: {
    color: "#2563EB",
    textDecoration: "none",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

// Mock data for Top Direct Holders
const mockDirectHoldersData = [
  {
    key: "1",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 16, 2025",
  },
  {
    key: "2",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "N/A",
  },
  {
    key: "3",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 15, 2025",
  },
  {
    key: "4",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "5",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "6",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "7",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "8",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "9",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
  {
    key: "10",
    holder: "Mr. Satya Nadella",
    position: "CEO",
    shares: "83875.000",
    reportDate: "Jan 14, 2025",
  },
];

export const TopDirectHolders = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockDirectHoldersData)[0]>[] = [
    {
      title: "Holder",
      dataIndex: "holder",
      key: "holder",
      width: 200,
      sorter: (a, b) => a.holder.localeCompare(b.holder),
      render: (text: string) => (
        <span className={classes.holderName}>{text}</span>
      ),
    },
    {
      title: "Position",
      dataIndex: "position",
      key: "position",
      width: 120,
      sorter: (a, b) => a.position.localeCompare(b.position),
      render: (text: string) => (
        <span className={classes.position}>{text}</span>
      ),
    },
    {
      title: "Shares",
      dataIndex: "shares",
      key: "shares",
      width: 150,
      sorter: (a, b) => parseFloat(a.shares) - parseFloat(b.shares),
      render: (text: string) => <span className={classes.shares}>{text}</span>,
    },
    {
      title: "Report date",
      dataIndex: "reportDate",
      key: "reportDate",
      width: 140,
      sorter: (a, b) => {
        if (a.reportDate === "N/A" || b.reportDate === "N/A") return 0;
        return (
          new Date(a.reportDate).getTime() - new Date(b.reportDate).getTime()
        );
      },
      render: (text: string) => (
        <span className={classes.reportDate}>{text}</span>
      ),
    },
  ];

  const ownershipData = [
    {
      name: "Mr. Satya Nadella",
      value: 71.83,
      color: "#10B981",
    },
    {
      name: "Mr. Satya Nadella",
      value: 6.02,
      color: "#2563EB",
    },
    {
      name: "Mr. Satya Nadella",
      value: 22.15,
      color: "#8B5CF6",
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.tableContainer}>
        <h3 className={classes.title}>Top Direct Holders</h3>
        <Table
          columns={columns}
          dataSource={mockDirectHoldersData}
          pagination={false}
          bordered
          scroll={{ x: 600 }}
          size="middle"
        />
      </div>

      <div className={classes.chartContainer}>
        <PieChartComponent data={ownershipData} />
      </div>

      <div className={classes.disclaimer}>
        * Please note that the shares above only reflect shares from the fund
        portfolio and the institutional portfolio. Shares from the personal
        portfolio are excluded from this Institutional Ownership Page. See these
        insiders' latest transactions{" "}
        <a href="#" className={classes.disclaimerLink}>
          here
        </a>{" "}
        on Insider Page.
      </div>
    </div>
  );
};
