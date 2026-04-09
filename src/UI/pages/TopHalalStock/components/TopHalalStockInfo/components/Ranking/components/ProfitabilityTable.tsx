import { useParams } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ProgressBar } from "../../Summary/component";
import { useProfitabilityRank } from "../../../../../../../../api/services/profitability-rank.hooks";
import type { ProfitabilityRankItem } from "../../../../../../../../api/services/profitability-rank.type";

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
    padding: "20px 24px",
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
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px",
    color: "#6B7280",
  },
  errorContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px",
    color: "#DC2626",
  },
  valueText: {
    color: "#6B7280",
    fontSize: "14px",
    marginLeft: "8px",
  },
});

// Helper function to get progress bar color based on score or description
const getScoreColor = (score?: number, description?: string): string => {
  if (description) {
    switch (description.toLowerCase()) {
      case "elite":
        return "#079455"; // Green
      case "good":
        return "#10B981"; // Light green
      case "poor":
        return "#f04438"; // Red
      default:
        break;
    }
  }

  if (score !== undefined) {
    if (score >= 7) return "#079455"; // Green for good scores
    if (score >= 5) return "#f79009"; // Orange for moderate scores
    return "#f04438"; // Red for poor scores
  }

  return "#6B7280"; // Default gray
};

// Helper function to format metric name
const formatMetricName = (name: string): string => {
  // Common abbreviations that should be uppercase
  const abbreviations: Record<string, string> = {
    roe: "ROE",
    roa: "ROA",
    roce: "ROCE",
    roic: "ROIC",
    fcf: "FCF",
  };

  // Check if the entire name is an abbreviation
  const lowerName = name.toLowerCase();
  if (abbreviations[lowerName]) {
    return abbreviations[lowerName];
  }

  // Otherwise, capitalize each word
  return name
    .split(" ")
    .map((word) => {
      const lowerWord = word.toLowerCase();
      if (abbreviations[lowerWord]) {
        return abbreviations[lowerWord];
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
};

interface ProfitabilityTableProps {
  tabAccessToken?: string;
}

export const ProfitabilityTable = ({
  tabAccessToken,
}: ProfitabilityTableProps) => {
  const classes = useStyles();
  const { symbol } = useParams<{ symbol: string }>();

  const {
    data: profitabilityData,
    isLoading,
    error,
  } = useProfitabilityRank(symbol || "", { tabAccessToken });

  // Filter out the final profitability score item and get only metrics
  const metrics =
    profitabilityData?.data.filter(
      (item): item is ProfitabilityRankItem & { final_score: number } =>
        item.final_score !== undefined &&
        item.name !== "final profitability score"
    ) || [];

  // Get the final profitability score item
  const finalScore = profitabilityData?.data.find(
    (item) => item.name === "final profitability score"
  );

  const columns: ColumnsType<(typeof metrics)[0]> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "193px",
      render: (text: string) => (
        <div>
          <span className={classes.metricLabel}>{formatMetricName(text)}</span>
        </div>
      ),
    },
    {
      title: "Current",
      dataIndex: "value",
      key: "value",
      width: 100,
      render: (text: string) => (
        <div>
          <span className={classes.valueText}>{text}</span>
        </div>
      ),
    },
    {
      title: "Score",
      dataIndex: "final_score",
      key: "final_score",
      width: 230,
      render: (_, record) => {
        const color = getScoreColor(record.final_score, record.description);
        return (
          <div className={classes.progressContainer}>
            <ProgressBar
              value={record.final_score || 0}
              max={10}
              color={color}
              showLabel={false}
              height={12}
              backgroundColor="#F3F4F6"
            />
          </div>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.loadingContainer}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classes.container}>
        <div className={classes.errorContainer}>
          Error loading profitability data: {error.message}
        </div>
      </div>
    );
  }

  const titleText = finalScore
    ? `Profitability Rank: ${finalScore.total_score?.toFixed(2) || 0}/10`
    : "Profitability Rank";

  return (
    <Table
      title={() => <div className={classes.title}>{titleText}</div>}
      columns={columns}
      dataSource={metrics.map((item, index) => ({
        ...item,
        key: item.name || index.toString(),
      }))}
      bordered
      pagination={false}
      showHeader={true}
      size="middle"
    />
  );
};
