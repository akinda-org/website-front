import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { ProgressBar } from "../../../../../../../../../src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Summary/component/ProgressBar";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  rankingTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  scoreCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: 500,
    color: "#181d27",
  },
});

// Mock data for Akinda Ranking Score
const mockRankingData = [
  {
    key: "1",
    criterion: "Profitability",
    score: 8,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "2",
    criterion: "Liquidity ratio",
    score: 6,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "3",
    criterion: "Financial strength",
    score: 7,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "4",
    criterion: "Value",
    score: 5,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "5",
    criterion: "Growth",
    score: 8,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "6",
    criterion: "Momentum",
    score: 9,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
  {
    key: "7",
    criterion: "Divident",
    score: 8,
    amzn: 8,
    msft1: 8,
    msft2: 8,
    msft3: 8,
    msft4: 8,
  },
];

// Helper function to get progress bar color based on score
const getScoreColor = (score: number) => {
  if (score >= 7) return "#079455"; // Green for good scores
  if (score >= 5) return "#f79009"; // Orange for moderate scores
  return "#f04438"; // Red for poor scores
};

export const AkindaRankingScore = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockRankingData)[0]>[] = [
    {
      title: "",
      dataIndex: "criterion",
      key: "criterion",
      width: 180,
      render: (text: string) => (
        <div
          style={{
            fontWeight: 600,
            color: "#181d27",
            textAlign: "left",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "8/10",
      dataIndex: "score",
      key: "score",
      width: 200,
      render: (score: number) => (
        <ProgressBar
          value={score}
          max={10}
          color={getScoreColor(score)}
          showLabel={true}
          height={8}
        />
      ),
    },
    {
      title: "AMZN",
      dataIndex: "amzn",
      key: "amzn",
      width: 120,
      align: "center",
      render: (score: number) => (
        <div className={classes.scoreCell}>{score}/10</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft1",
      key: "msft1",
      width: 120,
      align: "center",
      render: (score: number) => (
        <div className={classes.scoreCell}>{score}/10</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft2",
      key: "msft2",
      width: 120,
      align: "center",
      render: (score: number) => (
        <div className={classes.scoreCell}>{score}/10</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft3",
      key: "msft3",
      width: 120,
      align: "center",
      render: (score: number) => (
        <div className={classes.scoreCell}>{score}/10</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft4",
      key: "msft4",
      width: 120,
      align: "center",
      render: (score: number) => (
        <div className={classes.scoreCell}>{score}/10</div>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Akinda Ranking Score</h3>
      </div>

      <Table
        columns={columns}
        dataSource={mockRankingData}
        pagination={false}
        bordered
        scroll={{ x: 900 }}
        size="middle"
        className={classes.rankingTable}
      />
    </div>
  );
};
