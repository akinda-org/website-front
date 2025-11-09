import { useMemo } from "react";
import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { Spin } from "antd";
import { useParams } from "react-router-dom";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { ProgressBar } from "../../Summary/component";
import { useRankingScore } from "../../../../../../../../api/services/financial-integration.hooks";
import type {
  RankingScoreDetail,
  RankingScoreItem,
  RankingScoreOverall,
} from "../../../../../../../../api/services/financial-integration.type";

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
    gap: "16px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  averageList: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  averageItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
  },
  averageLabel: {
    fontSize: "12px",
    color: Color.text.quaternary["500"],
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  averageValue: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#181d27",
  },
  rankingTable: {
    "& .ant-table": {
      borderRadius: 0,
    },
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px 20px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  criterionCell: {
    fontWeight: 600,
    color: "#181d27",
    textAlign: "left",
  },
  stateMessage: {
    padding: "32px",
    textAlign: "center",
    color: Color.text.quaternary["500"],
  },
  scoreCell: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  progressWrapper: {
    width: "100%",
  },
  scoreValue: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#181d27",
  },
  ratingTag: {
    fontSize: "12px",
    fontWeight: 500,
    color: "#6B7280",
    textTransform: "capitalize",
  },
  dateText: {
    fontSize: "12px",
    color: Color.text.quaternary["500"],
  },
});

type RankingScoreMetricKey = Exclude<
  keyof RankingScoreOverall,
  "symbol" | "date"
>;

const METRIC_CONFIG: Array<{ key: RankingScoreMetricKey; label: string }> = [
  { key: "profitability_score", label: "Profitability" },
  { key: "liquidity_score", label: "Liquidity ratio" },
  { key: "financial_strength_score", label: "Financial strength" },
  { key: "gf_score", label: "Value" },
  { key: "growth_score", label: "Growth" },
  { key: "momentum_score", label: "Momentum" },
  { key: "dividend_score", label: "Divident" },
];

const getScoreColor = (score?: number, rating?: string) => {
  if (rating) {
    switch (rating.toLowerCase()) {
      case "elite":
      case "excellent":
        return "#079455";
      case "good":
      case "above average":
        return "#10B981";
      case "average":
        return "#f79009";
      case "weak":
      case "poor":
        return "#f04438";
      default:
        break;
    }
  }

  if (typeof score === "number") {
    if (score >= 7) return "#079455";
    if (score >= 5) return "#f79009";
    return "#f04438";
  }

  return "#6B7280";
};

const formatDate = (value?: string) => {
  if (!value) return undefined;

  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch (error) {
    return value;
  }
};

type RankingRow = {
  key: string;
  criterion: string;
} & Record<string, RankingScoreDetail | string>;

export const AkindaRankingScore = () => {
  const classes = useStyles();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, isFetching, error } = useRankingScore(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  const rankingItems = useMemo<RankingScoreItem[]>(() => {
    const items = data?.data ?? [];

    return Array.from(
      new Map(items.map((item) => [item.symbol, item])).values()
    );
  }, [data?.data]);

  const rankingRows = useMemo<RankingRow[]>(() => {
    if (!rankingItems.length) {
      return [];
    }

    return METRIC_CONFIG.map(({ key, label }) => {
      const row: RankingRow = { key, criterion: label };

      rankingItems.forEach((item) => {
        const detail = item.overallRank?.[key];
        if (detail) {
          row[item.symbol] = detail;
        }
      });

      return row;
    }).filter((row) => rankingItems.some((item) => row[item.symbol]));
  }, [rankingItems]);

  const columns: ColumnType<RankingRow>[] = useMemo(() => {
    const baseColumns: ColumnType<RankingRow>[] = [
      {
        title: "",
        dataIndex: "criterion",
        key: "criterion",
        width: 200,
        render: (text: string) => (
          <div className={classes.criterionCell}>{text}</div>
        ),
      },
    ];

    const symbolColumns = rankingItems.map((item) => ({
      title: item.symbol,
      dataIndex: item.symbol,
      key: item.symbol,
      width: 220,
      align: "center" as const,
      render: (value: RankingScoreDetail | string | undefined) => {
        if (!value || typeof value === "string") {
          return <div className={classes.scoreCell}>—</div>;
        }

        const score =
          typeof value.total_score === "number" &&
          !Number.isNaN(value.total_score)
            ? value.total_score
            : undefined;

        if (score === undefined) {
          return <div className={classes.scoreCell}>—</div>;
        }

        const color = getScoreColor(score, value.rating);
        const formattedDate = formatDate(value.date);

        return (
          <div className={classes.scoreCell}>
            <div className={classes.progressWrapper}>
              <ProgressBar
                value={Number(score.toFixed(2))}
                max={10}
                color={color}
                showLabel={false}
                height={10}
              />
            </div>
            <span className={classes.scoreValue}>{score.toFixed(2)}/10</span>
            {value.rating ? (
              <span className={classes.ratingTag}>{value.rating}</span>
            ) : null}
            {formattedDate ? (
              <span className={classes.dateText}>{formattedDate}</span>
            ) : null}
          </div>
        );
      },
    }));

    return [...baseColumns, ...symbolColumns];
  }, [classes, rankingItems]);

  const renderContent = () => {
    if (isLoading || isFetching) {
      return (
        <div className={classes.stateMessage}>
          <Spin />
        </div>
      );
    }

    if (error) {
      return (
        <div className={classes.stateMessage}>
          {`Failed to load ranking score data: ${error.message}`}
        </div>
      );
    }

    if (!rankingItems.length || !rankingRows.length) {
      return (
        <div className={classes.stateMessage}>
          No ranking score data available.
        </div>
      );
    }

    return (
      <Table
        columns={columns}
        dataSource={rankingRows}
        pagination={false}
        bordered
        scroll={{ x: 220 * rankingItems.length }}
        size="middle"
        className={classes.rankingTable}
      />
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Akinda Ranking Score</h3>
        <div className={classes.averageList}>
          {rankingItems.map((item) => (
            <div key={item.symbol} className={classes.averageItem}>
              <span className={classes.averageLabel}>{item.symbol}</span>
              <span className={classes.averageValue}>
                {typeof item.averageRanking === "number" &&
                !Number.isNaN(item.averageRanking)
                  ? `${item.averageRanking.toFixed(2)}/10`
                  : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {renderContent()}
    </div>
  );
};
