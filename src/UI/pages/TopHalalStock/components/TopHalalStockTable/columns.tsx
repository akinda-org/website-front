import type { ColumnType } from "antd/es/table";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Color } from "../../../../../assets/colors";
import {
  type ExtendedStockAnalysis,
  sortByMarketCap,
  sortByPrice,
  sortByRating,
  sortByRanking,
} from "./utils";
import { Tag } from "../../../../components/Tag/Tag";
import {
  formatNumberWithSuffix,
  getSignalTagColor,
} from "../TopHalalStockInfo/components/Ownership/utils";
import { Link } from "react-router-dom";

// Helper function to determine if value is positive or negative and return color
const getValueColor = (value: string | number | undefined): string | null => {
  if (!value || value === "-") return null;

  const valueStr = String(value);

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
    title: "Ticker",
    dataIndex: "symbol",
    key: "symbol",
    width: "80px",
    ellipsis: true,
    render: (symbol: string, record: StockAnalysis) => (
      <Link to={`/symbol/${symbol}`}>
        <TextTableValue
          color={Color.brand.solid}
          text={symbol || record.ticket || "-"}
        />
      </Link>
    ),
  },
  {
    title: "Company name",
    dataIndex: "companyName",
    key: "companyName",
    ellipsis: true,
    width: 100,
    render: (companyName: string, record: StockAnalysis) => (
      <div title={companyName || record.company || "-"}>
        {companyName || record.company || "-"}
      </div>
    ),
  },
  {
    title: "Sector",
    dataIndex: "sector",
    key: "sector",
    width: 100,
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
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
      const statusLower = halal_status.toLowerCase();
      const isHalal = statusLower === "halal";
      return (
        <Tag color={isHalal ? "#10B981" : "#EF4444"}>
          {halal_status.charAt(0).toUpperCase() + halal_status.slice(1)}
        </Tag>
      );
    },
  },
  {
    title: "Country",
    dataIndex: "country",
    key: "country",
    width: 80,
    render: (country: string) => <TextTableValue text={country || "-"} />,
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
    title: "P/E",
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
    width: 90,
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
    title: "Analysis rating",
    dataIndex: "consensus",
    key: "consensus",
    sorter: sortByRating,
    width: 90,
    render: (consensus: string, record: StockAnalysis) => {
      // Try consensus first, then grade, then signal as fallback
      const rating = consensus || (record as any).grade || record.signal || "-";
      const signalValue =
        record.signal || consensus || (record as any).grade || "";
      return rating && rating !== "-" ? (
        <Tag color={getSignalTagColor(signalValue)}>
          {rating
            .replace(/-/g, " ")
            .replace(/\b\w/g, (char: string) => char.toUpperCase())}
        </Tag>
      ) : (
        <Tag>–</Tag>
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
