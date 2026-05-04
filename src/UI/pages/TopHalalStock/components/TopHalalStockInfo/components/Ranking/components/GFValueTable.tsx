import { useParams } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ProgressBar } from "../../Summary/component";
import { useGFRank } from "../../../../../../../../api/services/gf-rank.hooks";
import type { GFRankItem } from "../../../../../../../../api/services/gf-rank.type";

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
    color: "var(--app-text-heading)",
    padding: "20px 24px",
  },
  metricLabel: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    fontSize: "14px",
  },
  scoreLabel: {
    color: "var(--app-text-heading)",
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
    color: "var(--app-text-heading)",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px",
    color: "var(--app-text-heading)",
  },
  errorContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px",
    color: "#DC2626",
  },
  valueText: {
    color: "var(--app-text-heading)",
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
      case "average":
        return "#f79009"; // Orange
      case "weak":
        return "#EA580C"; // Orange-red
      case "poor":
        return "#f04438"; // Red
      case "critical":
        return "#DC2626"; // Dark red
      case "overvalued":
        return "#DC2626"; // Dark red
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
    pe: "PE",
    nri: "NRI",
    pb: "PB",
    ps: "PS",
    peg: "PEG",
    ev: "EV",
    ebitda: "EBITDA",
    ebit: "EBIT",
  };

  // Check if the entire name is an abbreviation
  const lowerName = name.toLowerCase();
  if (abbreviations[lowerName]) {
    return abbreviations[lowerName];
  }

  // Otherwise, capitalize each word and handle abbreviations within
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

interface GFValueTableProps {
  tabAccessToken?: string;
}

export const GFValueTable = ({
  tabAccessToken,
}: GFValueTableProps) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { symbol } = useParams<{ symbol: string }>();

  const { data: gfData, isLoading, error } = useGFRank(symbol || "", {
    tabAccessToken,
  });

  // Filter out the final gf score item and get only metrics
  const metrics =
    gfData?.data.filter(
      (item): item is GFRankItem & { final_score: number } =>
        item.final_score !== undefined && item.name !== "final gf score"
    ) || [];

  // Get the final gf score item
  const finalScore = gfData?.data.find(
    (item) => item.name === "final gf score"
  );

  const columns: ColumnsType<(typeof metrics)[0]> = [
    {
      title: t("pages.topHalal.info.rankingTables.name"),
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
      title: t("pages.topHalal.info.rankingTables.current"),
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
      title: t("pages.topHalal.info.rankingTables.score"),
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
        <div className={classes.loadingContainer}>{t("pages.common.loading")}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classes.container}>
        <div className={classes.errorContainer}>
          {t("pages.topHalal.info.rankingTables.loadingGF", {
            message: error.message,
          })}
        </div>
      </div>
    );
  }

  const titleText = finalScore
    ? t("pages.topHalal.info.rankingTables.gfTitleWithScore", {
        score: finalScore.total_score?.toFixed(2) || 0,
      })
    : t("pages.topHalal.info.rankingTables.gfTitle");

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
