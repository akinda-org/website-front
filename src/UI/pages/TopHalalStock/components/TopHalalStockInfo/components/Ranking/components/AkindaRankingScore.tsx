import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ProgressBar } from "../../Summary/component";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    padding: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 24px 0",
  },
  tableContainer: {
    "& .ant-table": {
      border: "none",
      "& .ant-table-thead > tr > th": {
        border: "none",
        backgroundColor: "transparent",
        padding: "0 0 16px 0",
        color: "#6B7280",
        fontSize: "12px",
        fontWeight: "600",
        textTransform: "uppercase",
      },
      "& .ant-table-tbody > tr > td": {
        border: "none",
        padding: "16px 0",
        verticalAlign: "middle",
      },
      "& .ant-table-tbody > tr": {
        borderBottom: "1px solid #E5E7EB",
        "&:last-child": {
          borderBottom: "none",
        },
      },
    },
  },
  metricLabel: {
    color: "#181d27",
    fontWeight: "500",
    fontSize: "14px",
  },
  scoreLabel: {
    color: "#181d27",
    fontWeight: "500",
    fontSize: "14px",
    minWidth: "40px",
    textAlign: "right",
  },
  progressContainer: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
});

// Data for Akinda ranking score
const rankingData = [
  {
    key: "1",
    metric: "Profitability",
    score: 8,
    maxScore: 10,
    color: "#10B981",
  },
  {
    key: "2",
    metric: "Liquidity ratio",
    score: 6,
    maxScore: 10,
    color: "#F59E0B",
  },
  {
    key: "3",
    metric: "Financial strength",
    score: 7,
    maxScore: 10,
    color: "#10B981",
  },
  {
    key: "4",
    metric: "Value",
    score: 5,
    maxScore: 10,
    color: "#F59E0B",
  },
  {
    key: "5",
    metric: "Growth",
    score: 8,
    maxScore: 10,
    color: "#EF4444",
  },
  {
    key: "6",
    metric: "Momentum",
    score: 9,
    maxScore: 10,
    color: "#10B981",
  },
  {
    key: "7",
    metric: "Divident",
    score: 8,
    maxScore: 10,
    color: "#10B981",
  },
];

export const AkindaRankingScore = () => {
  const classes = useStyles();

  const columns: ColumnsType<(typeof rankingData)[0]> = [
    {
      dataIndex: "metric",
      key: "metric",
      width: 200,
      render: (text: string) => (
        <span className={classes.metricLabel}>{text}</span>
      ),
    },
    {
      dataIndex: "score",
      key: "score",
      render: (_, record) => (
        <div className={classes.progressContainer}>
          <ProgressBar
            value={record.score}
            max={record.maxScore}
            color={record.color}
            showLabel={false}
            height={12}
            backgroundColor="#F3F4F6"
          />
          <span className={classes.scoreLabel}>
            {record.score}/{record.maxScore}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>Akinda ranking score: 8/10</h3>

      <div className={classes.tableContainer}>
        <Table
          columns={columns}
          dataSource={rankingData}
          pagination={false}
          showHeader={true}
          size="middle"
        />
      </div>
    </div>
  );
};
