import { Avatar, Flex } from "antd";
import type { TFunction } from "i18next";
import type { ColumnType } from "antd/es/table";
import { Link } from "react-router-dom";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Tag } from "../../../../components/Tag/Tag";
import { formatNumberWithSuffix } from "../TopHalalStockInfo/components/Ownership/utils";
import {
  type ExtendedStockAnalysis,
  sortByMarketCap,
  sortByPrice,
  sortByRanking,
} from "./utils";

const getHalalStatusTagColor = (
  halal_status: string,
): "success" | "error" | "warning" => {
  const s = halal_status.toLowerCase().trim();
  if (s === "halal") return "success";
  if (
    s === "haram" ||
    s.includes("not halal") ||
    s === "non-halal" ||
    s === "non halal"
  ) {
    return "error";
  }
  if (
    s.includes("doubt") ||
    s === "questionable" ||
    s === "mixed" ||
    s === "uncertain"
  ) {
    return "warning";
  }
  return "warning";
};

const getValueColor = (value: string | number | undefined): string | null => {
  if (!value || value === "-") return null;

  const valueStr = String(value);

  if (valueStr.includes("+")) return "#10B981";
  if (
    valueStr.startsWith("-") ||
    (valueStr.includes("-") && !valueStr.includes("+"))
  ) {
    return "#EF4444";
  }

  const numValue = typeof value === "number" ? value : parseFloat(valueStr);
  if (isNaN(numValue)) return null;

  return numValue >= 0 ? "#10B981" : "#EF4444";
};

export const getBaseColumns = (
  t: TFunction,
): ColumnType<ExtendedStockAnalysis>[] => [
  {
    title: t("pages.topHalal.columns.company"),
    dataIndex: "companyName",
    key: "companyName",
    ellipsis: true,
    width: 240,
    render: (_companyName: string, record: ExtendedStockAnalysis) => {
      const companyName = record.company || record.companyName || "-";
      const symbol = record.symbol || (record as StockAnalysis).ticket || "-";
      const logoURL = record.logoURL;

      return (
        <Flex align="center" gap={12}>
          <Avatar
            src={logoURL}
            style={{
              width: 40,
              minWidth: 40,
              height: 40,
              borderRadius: "50%",
              border: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            {companyName.charAt(0)}
          </Avatar>
          <div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "var(--app-text-heading)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "155px",
              }}
            >
              {companyName}
            </div>
            <Link to={`/symbol/${symbol}`}>
              <span
                style={{
                  fontSize: 12,
                  color: "var(--app-brand-muted)",
                }}
              >
                {symbol}
              </span>
            </Link>
          </div>
        </Flex>
      );
    },
  },
  {
    title: t("pages.topHalal.columns.sector"),
    dataIndex: "sector",
    key: "sector",
    width: 110,
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
  },
  {
    title: t("pages.topHalal.columns.marketCap"),
    dataIndex: "marketCap",
    key: "marketCap",
    sorter: sortByMarketCap,
    width: 120,
    render: (marketCap: string, record: StockAnalysis) => {
      const marketCapNum =
        marketCap && !isNaN(Number(marketCap)) ? Number(marketCap) : null;
      const marketCapAltNum =
        record.market_cap && !isNaN(Number(record.market_cap))
          ? Number(record.market_cap)
          : null;

      const formatted =
        formatNumberWithSuffix(marketCapNum) ||
        formatNumberWithSuffix(marketCapAltNum) ||
        "-";

      return <TextTableValue text={formatted} />;
    },
  },
  {
    title: t("pages.topHalal.columns.price"),
    dataIndex: "price",
    key: "price",
    width: 90,
    sorter: sortByPrice,
    render: (price: string | number) => {
      const displayText = price ? String(price) : "-";
      const color = getValueColor(price);
      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: t("pages.topHalal.columns.change"),
    dataIndex: "change",
    key: "change",
    width: 110,
    render: (change: string | number) => {
      const displayText = change ? String(change) : "-";
      const color = getValueColor(change);
      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: t("pages.topHalal.columns.targetPrice"),
    dataIndex: "targetConsensus",
    key: "targetConsensus",
    width: 90,
    render: (targetConsensus: string | number) => (
      <TextTableValue text={targetConsensus ? String(targetConsensus) : "-"} />
    ),
  },
  {
    title: t("pages.topHalal.columns.pe"),
    dataIndex: "pe",
    key: "pe",
    width: 90,
    render: (pe: string | number) => {
      const displayText = pe ? String(pe) : "-";
      const color = getValueColor(pe);
      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: t("pages.topHalal.columns.halalStatus"),
    dataIndex: "halal_status",
    key: "halal_status",
    width: 100,
    render: (halal_status: string) => {
      if (!halal_status || halal_status === "-") {
        return <TextTableValue text="-" />;
      }
      return (
        <Tag color={getHalalStatusTagColor(halal_status)}>
          {halal_status.charAt(0).toUpperCase() + halal_status.slice(1)}
        </Tag>
      );
    },
  },
  {
    title: t("pages.topHalal.columns.ranking"),
    dataIndex: "ranking",
    key: "ranking",
    sorter: sortByRanking,
    width: 90,
    render: (ranking: string | number) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
];
