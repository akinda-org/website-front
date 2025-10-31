import type { ColumnType } from "antd/es/table";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Color } from "../../../../../assets/colors";
import { Tag } from "antd";

// Helper function to parse numeric values for sorting
const parseNumericValue = (value: string | number | undefined): number => {
  if (typeof value === "number") return value;
  if (!value || value === "-") return 0;

  // Remove currency symbols, commas, and common suffixes (T, B, M, K)
  const cleaned = String(value)
    .replace(/[$,\s]/g, "")
    .replace(/[Tt]rillion?/i, "000000000000")
    .replace(/[Bb]illion?/i, "000000000")
    .replace(/[Mm]illion?/i, "000000")
    .replace(/[Kk]?/i, "");

  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

type ExtendedStockAnalysis = StockAnalysis & {
  key: string;
  symbol?: string;
  companyName?: string;
  country?: string;
  marketCap?: string | number;
  pe?: string | number;
  price?: string | number;
  targetConsensus?: string | number;
  consensus?: string;
  grade?: string;
  ranking?: string | number;
};

export const baseColumns: ColumnType<ExtendedStockAnalysis>[] = [
  {
    title: "Ticker",
    dataIndex: "symbol",
    key: "symbol",
    render: (symbol: string, record: StockAnalysis) => (
      <TextTableValue
        color={Color.brand.solid}
        text={symbol || record.ticket || "-"}
      />
    ),
  },
  {
    title: "Sector",
    dataIndex: "sector",
    key: "sector",
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
  },
  {
    title: "Company name",
    dataIndex: "companyName",
    key: "companyName",
    ellipsis: true,
    render: (companyName: string, record: StockAnalysis) => (
      <div title={companyName || record.company || "-"}>
        {companyName || record.company || "-"}
      </div>
    ),
  },
  {
    title: "Country",
    dataIndex: "country",
    key: "country",
    render: (country: string) => <TextTableValue text={country || "-"} />,
  },
  {
    title: "Market cap",
    dataIndex: "marketCap",
    key: "marketCap",
    sorter: (a, b) => {
      const aValue = parseNumericValue(
        (a as ExtendedStockAnalysis).marketCap || a.market_cap
      );
      const bValue = parseNumericValue(
        (b as ExtendedStockAnalysis).marketCap || b.market_cap
      );
      return aValue - bValue;
    },
    render: (marketCap: string, record: StockAnalysis) => (
      <TextTableValue text={marketCap || record.market_cap || "-"} />
    ),
  },
  {
    title: "P/E",
    dataIndex: "pe",
    key: "pe",
    render: (pe: string | number) => (
      <TextTableValue text={pe ? String(pe) : "-"} />
    ),
  },
  {
    title: "Price",
    dataIndex: "price",
    key: "price",
    sorter: (a, b) => {
      const aValue = parseNumericValue((a as ExtendedStockAnalysis).price);
      const bValue = parseNumericValue((b as ExtendedStockAnalysis).price);
      return aValue - bValue;
    },
    render: (price: string | number) => (
      <TextTableValue text={price ? String(price) : "-"} />
    ),
  },
  {
    title: "Target price",
    dataIndex: "targetConsensus",
    key: "targetConsensus",
    render: (targetConsensus: string | number) => (
      <TextTableValue text={targetConsensus ? String(targetConsensus) : "-"} />
    ),
  },
  {
    title: "Analysis rating",
    dataIndex: "consensus",
    key: "consensus",
    sorter: (a, b) => {
      const aRating =
        (a as ExtendedStockAnalysis).consensus ||
        (a as ExtendedStockAnalysis).grade ||
        a.signal ||
        "";
      const bRating =
        (b as ExtendedStockAnalysis).consensus ||
        (b as ExtendedStockAnalysis).grade ||
        b.signal ||
        "";
      return aRating.localeCompare(bRating);
    },
    render: (consensus: string, record: StockAnalysis) => {
      // Try consensus first, then grade, then signal as fallback
      const rating = consensus || (record as any).grade || record.signal || "-";
      return <Tag>{rating}</Tag>;
    },
  },
  {
    title: "Ranking",
    dataIndex: "ranking",
    key: "ranking",
    sorter: (a, b) => {
      const aValue = parseNumericValue((a as ExtendedStockAnalysis).ranking);
      const bValue = parseNumericValue((b as ExtendedStockAnalysis).ranking);
      return aValue - bValue;
    },
    render: (ranking: string | number) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
];
