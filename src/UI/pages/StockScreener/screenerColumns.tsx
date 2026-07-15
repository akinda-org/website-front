import type { ColumnType } from "antd/es/table";
import type { TFunction } from "i18next";
import type { ReactNode } from "react";
import type { StockScreenerRow } from "../../../api/services/stock-screener.type";
import type { ScreenerViewTab } from "../../../api/services/stock-screener.type";
import { HalalStatusBadge } from "../../components/HalalStatusBadge/HalalStatusBadge";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { ScreenerCompanyCell } from "./ScreenerCompanyCell";
import {
  formatCompact,
  formatMarketCap,
  formatPercent,
  formatPrice,
  percentColor,
  ratingColor,
} from "./screenerFormat";
import styles from "./stockScreener.module.css";

const numericColumn = (
  col: ColumnType<StockScreenerRow>,
): ColumnType<StockScreenerRow> => ({
  ...col,
  onCell: () => ({ className: styles.numericCol }),
  onHeaderCell: () => ({ className: styles.numericCol }),
});

const NumericCell = ({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) => (
  <span className={styles.numericCell} title={title}>
    {children}
  </span>
);

export const getScreenerColumns = (
  t: TFunction,
  view: ScreenerViewTab,
  page: number,
  pageSize: number,
): ColumnType<StockScreenerRow>[] => {
  const rowOffset = (page - 1) * pageSize;

  const indexColumn: ColumnType<StockScreenerRow> = numericColumn({
    title: t("pages.stockScreener.columns.no"),
    key: "index",
    width: 40,
    align: "right",
    render: (_: unknown, __, index) => {
      const no = String(rowOffset + index + 1);
      return (
        <NumericCell title={no}>
          <span style={{ color: "var(--app-text-secondary)" }}>{no}</span>
        </NumericCell>
      );
    },
  });

  const finvizCore: ColumnType<StockScreenerRow>[] = [
    indexColumn,
    {
      title: t("pages.stockScreener.columns.company"),
      dataIndex: "companyName",
      key: "company",
      width: 168,
      ellipsis: true,
      render: (_name: string, record: StockScreenerRow) => (
        <ScreenerCompanyCell
          company={record.companyName}
          ticker={record.symbol}
          logoURL={record.logoURL}
        />
      ),
    },
    {
      title: t("pages.stockScreener.columns.status"),
      dataIndex: "halalStatus",
      key: "halalStatus",
      width: 72,
      render: (status: string) => (
        <HalalStatusBadge status={status} className={styles.statusCompact} />
      ),
    },
    {
      title: t("pages.stockScreener.columns.sector"),
      dataIndex: "sector",
      key: "sector",
      width: 92,
      ellipsis: true,
      render: (v: string) => <TextTableValue text={v || "-"} />,
    },
    {
      title: t("pages.stockScreener.columns.industry"),
      dataIndex: "industry",
      key: "industry",
      width: 100,
      ellipsis: true,
      render: (v: string) => <TextTableValue text={v || "-"} />,
    },
    numericColumn({
      title: t("pages.stockScreener.columns.marketCap"),
      dataIndex: "marketCap",
      key: "marketCap",
      width: 76,
      align: "right",
      render: (v: number | null) => {
        const text = formatMarketCap(v);
        return (
          <NumericCell title={text}>
            <TextTableValue text={text} />
          </NumericCell>
        );
      },
    }),
    numericColumn({
      title: t("pages.stockScreener.columns.price"),
      dataIndex: "price",
      key: "price",
      width: 72,
      align: "right",
      render: (price: number | null) => {
        const text = formatPrice(price);
        return (
          <NumericCell title={text}>
            <span style={{ fontWeight: 600 }}>{text}</span>
          </NumericCell>
        );
      },
    }),
    numericColumn({
      title: t("pages.stockScreener.columns.change"),
      dataIndex: "changePercentage",
      key: "changePercentage",
      width: 64,
      align: "right",
      render: (value: number | null) => {
        const text = formatPercent(value);
        const color = percentColor(value);
        return (
          <NumericCell title={text}>
            <span style={{ fontWeight: 600, color }}>{text}</span>
          </NumericCell>
        );
      },
    }),
    numericColumn({
      title: t("pages.stockScreener.columns.volume"),
      dataIndex: "volume",
      key: "volume",
      width: 68,
      align: "right",
      render: (v: number | null) => {
        const text = formatCompact(v);
        return (
          <NumericCell title={text}>
            <TextTableValue text={text} />
          </NumericCell>
        );
      },
    }),
    numericColumn({
      title: t("pages.stockScreener.columns.rating"),
      dataIndex: "rating",
      key: "rating",
      width: 48,
      align: "right",
      render: (rating: number | null) => {
        if (rating === null) {
          return (
            <NumericCell>
              <TextTableValue text="-" />
            </NumericCell>
          );
        }
        const text = rating.toFixed(1);
        const color = ratingColor(rating);
        return (
          <NumericCell title={text}>
            <span style={{ fontWeight: 700, color }}>{text}</span>
          </NumericCell>
        );
      },
    }),
  ];

  if (view === "core") {
    return finvizCore;
  }

  const extras: ColumnType<StockScreenerRow>[] = [];
  if (view === "valuation") {
    extras.push(
      numericColumn({
        title: "P/E",
        dataIndex: "peRatio",
        key: "peRatio",
        width: 56,
        align: "right",
        render: (v: number | null) => {
          const text = v !== null ? v.toFixed(2) : "-";
          return (
            <NumericCell title={text}>
              <TextTableValue text={text} />
            </NumericCell>
          );
        },
      }),
    );
  }
  if (view === "dividends") {
    extras.push(
      numericColumn({
        title: t("pages.stockScreener.columns.dividendYield"),
        dataIndex: "dividendYield",
        key: "dividendYield",
        width: 64,
        align: "right",
        render: (v: number | null) => {
          const text = v !== null ? `${v.toFixed(2)}%` : "-";
          return (
            <NumericCell title={text}>
              <TextTableValue text={text} />
            </NumericCell>
          );
        },
      }),
    );
  }
  if (view === "technical") {
    extras.push(
      numericColumn({
        title: t("pages.stockScreener.columns.week52High"),
        dataIndex: "week52High",
        key: "week52High",
        width: 68,
        align: "right",
        render: (v: number | null) => {
          const text = formatPrice(v);
          return (
            <NumericCell title={text}>
              <TextTableValue text={text} />
            </NumericCell>
          );
        },
      }),
      numericColumn({
        title: t("pages.stockScreener.columns.week52Low"),
        dataIndex: "week52Low",
        key: "week52Low",
        width: 68,
        align: "right",
        render: (v: number | null) => {
          const text = formatPrice(v);
          return (
            <NumericCell title={text}>
              <TextTableValue text={text} />
            </NumericCell>
          );
        },
      }),
    );
  }

  return [...finvizCore, ...extras];
};

const DEFAULT_COLUMN_WIDTH = 64;

export const getScreenerTableScrollX = (
  columns: ColumnType<StockScreenerRow>[],
): number =>
  columns.reduce((total, col) => {
    const width = col.width;
    return total + (typeof width === "number" ? width : DEFAULT_COLUMN_WIDTH);
  }, 0);
