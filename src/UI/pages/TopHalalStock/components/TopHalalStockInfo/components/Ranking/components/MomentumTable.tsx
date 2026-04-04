import { useParams } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ProgressBar } from "../../Summary/component";
import { useMomentumRank } from "../../../../../../../../api/services/momentum-rank.hooks";
import type { MomentumRankItem } from "../../../../../../../../api/services/momentum-rank.type";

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
      case "excellent":
        return "#079455"; // Green
      case "good":
        return "#10B981"; // Light green
      case "average":
        return "#f79009"; // Orange
      case "above average":
        return "#10B981"; // Light green
      case "weak":
        return "#EA580C"; // Orange-red
      case "poor":
        return "#f04438"; // Red
      case "critical":
        return "#DC2626"; // Dark red
      case "overvalued":
        return "#DC2626"; // Dark red
      case "safe zone":
        return "#079455"; // Green
      case "healthy upward trend":
        return "#079455"; // Green
      case "building momentum":
        return "#079455"; // Green
      case "extreme":
        return "#DC2626"; // Dark red
      case "overbought":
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
    rsi: "RSI",
  };

  const lowerName = name.toLowerCase();

  // Handle number patterns for days
  if (lowerName.includes("five day")) {
    return name.replace(/five day/gi, "5-Day");
  }
  if (lowerName.includes("nine day")) {
    return name.replace(/nine day/gi, "9-Day");
  }
  if (lowerName.includes("fourteen day")) {
    return name.replace(/fourteen day/gi, "14-Day");
  }
  if (lowerName.includes("thirty day")) {
    return name.replace(/thirty day/gi, "30-Day");
  }

  // Handle "three one month", "six one month", "twelve one month" patterns
  // These appear to mean "3-month", "6-month", "12-month"
  if (lowerName.includes("three one month")) {
    return name.replace(/three one month/gi, "3-Month");
  }
  if (lowerName.includes("six one month")) {
    return name.replace(/six one month/gi, "6-Month");
  }
  if (lowerName.includes("twelve one month")) {
    return name.replace(/twelve one month/gi, "12-Month");
  }

  // Otherwise, capitalize each word and handle abbreviations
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

interface MomentumTableProps {
  tabAccessToken?: string;
}

export const MomentumTable = ({
  tabAccessToken,
}: MomentumTableProps) => {
  const classes = useStyles();
  const { symbol } = useParams<{ symbol: string }>();

  const {
    data: momentumData,
    isLoading,
    error,
  } = useMomentumRank(symbol || "", { tabAccessToken });

  // Filter out the final momentum score item and get only metrics
  const metrics =
    momentumData?.data.filter(
      (item): item is MomentumRankItem & { final_score: number } =>
        item.final_score !== undefined && item.name !== "final momentum score"
    ) || [];

  // Get the final momentum score item
  const finalScore = momentumData?.data.find(
    (item) => item.name === "final momentum score"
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
          Error loading momentum data: {error.message}
        </div>
      </div>
    );
  }

  const titleText = finalScore
    ? `Momentum Rank: ${finalScore.total_score?.toFixed(2) || 0}/10`
    : "Momentum Rank";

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
