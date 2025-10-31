import type { ColumnType } from "antd/es/table";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Color } from "../../../../../assets/colors";
import { Tag } from "antd";
import {
  type ExtendedStockAnalysis,
  sortByMarketCap,
  sortByPrice,
  sortByRating,
  sortByRanking,
} from "./utils";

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
    sorter: sortByMarketCap,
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
    sorter: sortByPrice,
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
    sorter: sortByRating,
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
    sorter: sortByRanking,
    render: (ranking: string | number) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
];
