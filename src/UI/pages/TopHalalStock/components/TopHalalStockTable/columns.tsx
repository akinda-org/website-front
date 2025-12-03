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

export const baseColumns: ColumnType<ExtendedStockAnalysis>[] = [
  {
    title: "Ticker",
    dataIndex: "symbol",
    key: "symbol",
    width: "85px",
    ellipsis: true,
    render: (symbol: string, record: StockAnalysis) => (
      <TextTableValue
        color={Color.brand.solid}
        text={symbol || record.ticket || "-"}
      />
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
    width: 90,
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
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
    render: (pe: string | number) => (
      <TextTableValue text={pe ? String(pe) : "-"} />
    ),
  },
  {
    title: "Price",
    dataIndex: "price",
    key: "price",
    width: 90,
    sorter: sortByPrice,
    render: (price: string | number) => (
      <TextTableValue text={price ? String(price) : "-"} />
    ),
  },
  {
    title: "Change",
    dataIndex: "change",
    key: "change",
    width: 90,
    render: (change: string | number) => (
      <TextTableValue text={change ? String(change) : "-"} />
    ),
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
