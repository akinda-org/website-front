import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  consensusTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "left",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  currencyCell: {
    color: "#181d27",
    fontWeight: 500,
  },
  percentageCell: {
    color: "#181d27",
    fontWeight: 500,
  },
  analystCell: {
    color: "#181d27",
    fontWeight: 500,
  },
});

// Mock data for Consensus Dividend Estimates
const mockConsensusData = [
  {
    key: "1",
    fiscalPeriodEnding: "Jan 2025",
    consensusRate: "$3.26",
    consensusYield: "0.74%",
    low: "$2.89",
    high: "$3.49",
    numberOfAnalysts: "14",
  },
  {
    key: "2",
    fiscalPeriodEnding: "Jan 2026",
    consensusRate: "$3.65",
    consensusYield: "0.74%",
    low: "$2.89",
    high: "$3.49",
    numberOfAnalysts: "14",
  },
  {
    key: "3",
    fiscalPeriodEnding: "Jan 2027",
    consensusRate: "$3.47",
    consensusYield: "0.74%",
    low: "$2.89",
    high: "$3.49",
    numberOfAnalysts: "14",
  },
];

export const ConsensusDividendEstimates = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockConsensusData)[0]>[] = [
    {
      title: "Fiscal Period Ending",
      dataIndex: "fiscalPeriodEnding",
      key: "fiscalPeriodEnding",
      width: 180,
    },
    {
      title: "Consensus Rate",
      dataIndex: "consensusRate",
      key: "consensusRate",
      width: 140,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "Consensus Yield",
      dataIndex: "consensusYield",
      key: "consensusYield",
      width: 140,
      render: (text: string) => (
        <div className={classes.percentageCell}>{text}</div>
      ),
    },
    {
      title: "Low",
      dataIndex: "low",
      key: "low",
      width: 100,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "High",
      dataIndex: "high",
      key: "high",
      width: 100,
      render: (text: string) => (
        <div className={classes.currencyCell}>{text}</div>
      ),
    },
    {
      title: "# of Analysts",
      dataIndex: "numberOfAnalysts",
      key: "numberOfAnalysts",
      width: 120,
      render: (text: string) => (
        <div className={classes.analystCell}>{text}</div>
      ),
    },
  ];

  return (
    <Table
      title={() => (
        <div className={classes.header}>
          <h3 className={classes.title}>Consensus Dividend Estimates</h3>
        </div>
      )}
      columns={columns}
      dataSource={mockConsensusData}
      pagination={false}
      bordered
      scroll={{ x: 800 }}
      size="middle"
    />
  );
};
