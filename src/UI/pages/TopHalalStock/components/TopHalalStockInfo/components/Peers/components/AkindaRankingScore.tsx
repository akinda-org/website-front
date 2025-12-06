import { useMemo } from "react";
import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { Spin } from "antd";
import { useParams } from "react-router-dom";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";
import { useRankingScore } from "../../../../../../../../api/services/financial-integration.hooks";
import type {
  RankingScoreDetail,
  RankingScoreItem,
  RankingScoreOverall,
} from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
  },
  title: {
    fontSize: "20px",
    fontWeight: 600,
    lineHeight: "30px",
    color: "#181d27",
    margin: 0,
  },
  rankingTable: {
    "& .ant-table": {
      borderRadius: 0,
    },
    "& .ant-table-thead > tr > th": {
      backgroundColor: "white",
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px",
      height: "50px",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px 24px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  criterionCell: {
    fontWeight: 500,
    fontSize: "14px",
    lineHeight: "20px",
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
    flexDirection: "row",
    alignItems: "center",
    gap: "12px",
    width: "100%",
  },
  progressWrapper: {
    flex: 1,
    height: "8px",
    position: "relative",
    borderRadius: "9999px",
    backgroundColor: Color.border.secondary,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: "9999px",
    transition: "width 0.3s ease",
  },
  scoreValue: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#414651",
    whiteSpace: "nowrap",
  },
  headerCell: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  headerText: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
    color: Color.text.quaternary["500"],
  },
  peerCell: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
    textAlign: "left",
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
  { key: "dividend_score", label: "Dividend" },
];

type RankingRow = {
  key: string;
  criterion: string;
} & Record<string, RankingScoreDetail | string>;

export const AkindaRankingScore = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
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

  // Get all symbols from request, including those without data
  const allSymbols = useMemo<string[]>(() => {
    const symbolsFromData = rankingItems.map((item) => item.symbol);
    const requestedSymbols = requestSymbols.map((s) => s.toUpperCase());

    // Combine and deduplicate, prioritizing requested symbols order
    const allSymbolsSet = new Set([...requestedSymbols, ...symbolsFromData]);
    return Array.from(allSymbolsSet);
  }, [rankingItems, requestSymbols]);

  const rankingRows = useMemo<RankingRow[]>(() => {
    return METRIC_CONFIG.map(({ key, label }) => {
      const row: RankingRow = { key, criterion: label };

      allSymbols.forEach((symbol) => {
        const item = rankingItems.find((item) => item.symbol === symbol);
        const detail = item?.overallRank?.[key];
        if (detail) {
          row[symbol] = detail;
        } else {
          row[symbol] = "—";
        }
      });

      return row;
    });
  }, [rankingItems, allSymbols]);

  const columns: ColumnType<RankingRow>[] = useMemo(() => {
    const baseColumns: ColumnType<RankingRow>[] = [
      {
        title: "",
        dataIndex: "criterion",
        key: "criterion",
        width: 200,
        fixed: "left",
        render: (text: string) => (
          <div className={classes.criterionCell}>{text}</div>
        ),
      },
    ];

    // Other columns show symbol in header and simple text in cells
    const peerColumns = allSymbols.map((symbol) => ({
      title: (
        <div className={classes.headerCell}>
          <span className={classes.headerText}>{symbol}</span>
        </div>
      ),
      dataIndex: symbol,
      key: symbol,
      width: 220,
      align: "left" as const,
      render: (value: RankingScoreDetail | string | undefined) => {
        if (!value || typeof value === "string") {
          return <div className={classes.peerCell}>—</div>;
        }

        const score =
          typeof value.total_score === "number" &&
          !Number.isNaN(value.total_score)
            ? value.total_score
            : undefined;

        if (score === undefined) {
          return <div className={classes.peerCell}>—</div>;
        }

        return <div className={classes.peerCell}>{score}/10</div>;
      },
    }));

    return [...baseColumns, ...peerColumns];
  }, [classes, allSymbols]);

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

    if (!rankingRows.length) {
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
        scroll={{
          x: 220 * allSymbols.length,
          ...(isMobile ? { y: 400 } : {}),
        }}
        size="middle"
        className={classes.rankingTable}
      />
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Akinda Ranking Score</h3>
      </div>

      {renderContent()}
    </div>
  );
};
