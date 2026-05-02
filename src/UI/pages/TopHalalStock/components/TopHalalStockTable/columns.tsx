import { Avatar, Flex } from "antd";
import type { ColumnType } from "antd/es/table";
import { Link } from "react-router-dom";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Color } from "../../../../../assets/colors";
import { formatNumberWithSuffix } from "../TopHalalStockInfo/components/Ownership/utils";
import {
  type ExtendedStockAnalysis,
  formatPeRatioForTable,
  parsePeRatioValue,
  sortByMarketCap,
  sortByPrice,
  sortByRanking,
} from "./utils";

// Helper function to determine if value is positive or negative and return color
const getValueColor = (value: string | number | undefined): string | null => {
  if (value === undefined || value === null || value === "-") return null;

  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return value >= 0 ? "#10B981" : "#EF4444";
  }

  const valueStr = String(value);
  if (valueStr.trim() === "") return null;

  // For formatted change values (like "+1.23%" or "-1.23%")
  // Check if string contains "+" (positive change)
  if (valueStr.includes("+")) {
    return "#10B981"; // positive (green)
  }
  // Check if string starts with "-" or contains "-" without "+" (negative change)
  if (
    valueStr.startsWith("-") ||
    (valueStr.includes("-") && !valueStr.includes("+"))
  ) {
    return "#EF4444"; // negative (red)
  }

  // Parse numeric value for Price and P/E
  const numValue = typeof value === "number" ? value : parseFloat(valueStr);
  if (isNaN(numValue)) return null;

  return numValue >= 0 ? "#10B981" : "#EF4444";
};

export const baseColumns: ColumnType<ExtendedStockAnalysis>[] = [
  {
    title: "Company",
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
                color: Color.text.secondary["700"],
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
                  color: Color.brand.secondary,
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
    title: "Sector",
    dataIndex: "sector",
    key: "sector",
    width: 110,
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
  },
  {
    title: "Market cap",
    dataIndex: "marketCap",
    key: "marketCap",
    sorter: sortByMarketCap,
    width: 120,
    render: (marketCap: string, record: StockAnalysis) => {
      // Convert string to number for formatNumberWithSuffix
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
    title: "Price",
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
    title: "Change",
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
    title: "Target price",
    dataIndex: "targetConsensus",
    key: "targetConsensus",
    width: 90,
    render: (targetConsensus: string | number) => (
      <TextTableValue text={targetConsensus ? String(targetConsensus) : "-"} />
    ),
  },
  {
    title: "P/E",
    dataIndex: "pe",
    key: "pe",
    width: 90,
    render: (pe: string | number) => {
      const numericPe = parsePeRatioValue(pe);
      const displayText = formatPeRatioForTable(pe);
      const color =
        numericPe !== null ? getValueColor(numericPe) : getValueColor(displayText);
      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: "Halal Status",
    dataIndex: "halal_status",
    key: "halal_status",
    width: 100,
    render: (halal_status: string) => {
      if (!halal_status || halal_status === "-") {
        return <TextTableValue text="-" />;
      }
      const statusLower = halal_status.toLowerCase().trim();
      const bgColor =
        statusLower === "halal"
          ? Color.success[500]
          : statusLower === "not_halal" || statusLower === "not-halal"
            ? Color.error[500]
            : statusLower === "doubtful"
              ? "#F79009"
              : Color.gray[400];
      return (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "2px 8px",
            borderRadius: 9999,
            backgroundColor: bgColor,
            color: "#fff",
            fontSize: 12,
            fontWeight: 500,
            lineHeight: "18px",
            whiteSpace: "nowrap",
          }}
        >
          {halal_status
            .replace(/[_-]/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase())}
        </span>
      );
    },
  },
  {
    title: "Ranking",
    dataIndex: "ranking",
    key: "ranking",
    sorter: sortByRanking,
    width: 90,
    render: (ranking: string | number) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
];
