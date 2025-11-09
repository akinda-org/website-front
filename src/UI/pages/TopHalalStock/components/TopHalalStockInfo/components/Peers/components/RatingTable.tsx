import { useMemo } from "react";
import { Spin } from "antd";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useRating } from "../../../../../../../../api/services/financial-integration.hooks";
import type { RatingItem } from "../../../../../../../../api/services/financial-integration.type";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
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
  subtitle: {
    fontSize: "14px",
    color: Color.text.quaternary["500"],
    margin: 0,
  },
  ratingTable: {
    "& .ant-table": {
      borderRadius: 0,
    },
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
      backgroundColor: "#F9FAFB",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "16px 20px",
      textAlign: "center",
      fontSize: "14px",
      color: "#181d27",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  symbolCell: {
    textAlign: "left",
    fontWeight: 600,
    textTransform: "uppercase",
  },
  consensusTag: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 10px",
    borderRadius: "999px",
    fontWeight: 600,
    fontSize: "12px",
    textTransform: "uppercase",
    backgroundColor: "#EEF2FF",
    color: "#6025E6",
  },
  stateMessage: {
    padding: "32px",
    textAlign: "center",
    color: Color.text.quaternary["500"],
  },
});

interface RatingRow {
  key: string;
  symbol: string;
  consensus: string;
  strongBuy: number;
  buy: number;
  hold: number;
  sell: number;
  strongSell: number;
  saAnalystsCovering: number;
  wallStreetAnalysts: number;
}

const formatNumber = (value?: number) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US").format(value);
};

const getConsensusColor = (consensus: string) => {
  const normalized = consensus.toLowerCase();

  if (normalized.includes("buy")) {
    return {
      background: "#ECFDF3",
      color: "#027A48",
    };
  }

  if (normalized.includes("sell")) {
    return {
      background: "#FEF3F2",
      color: "#B42318",
    };
  }

  return {
    background: "#F2F4F7",
    color: "#344054",
  };
};

export const RatingTable = () => {
  const classes = useStyles();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = useMemo(() => [symbol.toUpperCase()], [symbol]);

  const { data, isLoading, isFetching, error } = useRating(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  const rows = useMemo<RatingRow[]>(() => {
    const items = data?.data ?? [];
    const unique: RatingItem[] = Array.from(
      new Map(items.map((item) => [item.symbol, item])).values()
    );

    return unique.map((item) => ({
      key: item.symbol,
      symbol: item.symbol,
      consensus: item.ratingData?.consensus ?? "—",
      strongBuy: item.ratingData?.strongBuy ?? 0,
      buy: item.ratingData?.buy ?? 0,
      hold: item.ratingData?.hold ?? 0,
      sell: item.ratingData?.sell ?? 0,
      strongSell: item.ratingData?.strongSell ?? 0,
      saAnalystsCovering: item.saAnalystsCovering ?? 0,
      wallStreetAnalysts: item.wallStreetAnalysts ?? 0,
    }));
  }, [data?.data]);

  const columns: ColumnType<RatingRow>[] = useMemo(() => {
    const baseColumns: ColumnType<RatingRow>[] = [
      {
        title: "Symbol",
        dataIndex: "symbol",
        key: "symbol",
        width: 140,
        render: (value: string) => (
          <span className={classes.symbolCell}>{value}</span>
        ),
      },
      {
        title: "Consensus",
        dataIndex: "consensus",
        key: "consensus",
        width: 160,
        render: (value: string) => {
          if (!value || value === "—") {
            return "—";
          }

          const colors = getConsensusColor(value);

          return (
            <span
              className={classes.consensusTag}
              style={{
                backgroundColor: colors.background,
                color: colors.color,
              }}
            >
              {value}
            </span>
          );
        },
      },
    ];

    const ratingColumns: Array<ColumnType<RatingRow>> = [
      {
        title: "Strong Buy",
        dataIndex: "strongBuy",
        key: "strongBuy",
      },
      {
        title: "Buy",
        dataIndex: "buy",
        key: "buy",
      },
      {
        title: "Hold",
        dataIndex: "hold",
        key: "hold",
      },
      {
        title: "Sell",
        dataIndex: "sell",
        key: "sell",
      },
      {
        title: "Strong Sell",
        dataIndex: "strongSell",
        key: "strongSell",
      },
    ].map((column) => ({
      ...column,
      width: 140,
      render: (value: number) => formatNumber(value),
    }));

    const coverageColumns: Array<ColumnType<RatingRow>> = [
      {
        title: "SA Analysts Covering",
        dataIndex: "saAnalystsCovering",
        key: "saAnalystsCovering",
      },
      {
        title: "Wall Street Analysts",
        dataIndex: "wallStreetAnalysts",
        key: "wallStreetAnalysts",
      },
    ].map((column) => ({
      ...column,
      width: 180,
      render: (value: number) => formatNumber(value),
    }));

    return [...baseColumns, ...ratingColumns, ...coverageColumns];
  }, [classes.consensusTag, classes.symbolCell]);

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
          {`Failed to load analyst ratings: ${error.message}`}
        </div>
      );
    }

    if (!rows.length) {
      return (
        <div className={classes.stateMessage}>
          No analyst rating data available.
        </div>
      );
    }

    return (
      <Table
        columns={columns}
        dataSource={rows}
        pagination={false}
        bordered
        scroll={{ x: 200 + 140 * 5 + 180 * 2 }}
        size="middle"
        className={classes.ratingTable}
      />
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Analyst Ratings</h3>
        <p className={classes.subtitle}>
          Consensus breakdown from Wall Street & Seeking Alpha analysts
        </p>
      </div>
      {renderContent()}
    </div>
  );
};

