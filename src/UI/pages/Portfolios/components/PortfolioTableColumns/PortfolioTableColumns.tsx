import type { TFunction } from "i18next";
import { Avatar, Flex } from "antd";
import type { ColumnType } from "antd/es/table";
import type { PortfolioStock } from "../../../../../api/services/portfolio.type";
import { TrashtIcon } from "../../../../../assets/icons";
import { Color } from "../../../../../assets/colors";
import { resolveStockLogoUrl } from "../../../../../utils/stockLogo";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { TableActionButton } from "../../../../components/TableValues/TableActionButton/TableActionButton";
import { Tag } from "../../../../components/Tag/Tag";
import { Link } from "react-router-dom";
import { getSignalTagColor } from "../../../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

interface GetPortfolioColumnsParams {
  onDeleteStock: (
    stockId: string,
    ticker?: PortfolioStock["ticker"],
  ) => void | Promise<void>;
  showActions?: boolean;
  t: TFunction;
}

const getValueColor = (value: string | number | undefined): string | null => {
  if (value === undefined || value === null) return null;

  const valueStr = String(value);

  if (valueStr.includes("+")) {
    return "#10B981";
  }

  if (
    valueStr.startsWith("-") ||
    (valueStr.includes("-") && !valueStr.includes("+"))
  ) {
    return "#EF4444";
  }

  const numValue = typeof value === "number" ? value : parseFloat(valueStr);
  if (Number.isNaN(numValue)) return null;

  return numValue >= 0 ? "#10B981" : "#EF4444";
};

export const getPortfolioColumns = ({
  onDeleteStock,
  showActions = true,
  t,
}: GetPortfolioColumnsParams): ColumnType<PortfolioStock>[] => [
  {
    title: t("pages.portfolios.columns.company"),
    dataIndex: "company",
    key: "company",
    ellipsis: true,
    width: 240,
    render: (_company: string, record: PortfolioStock) => {
      const companyName = record.company || "-";
      const symbol = record.ticker || "-";
      const logoURL = resolveStockLogoUrl(record.logoURL, record.ticker);

      return (
        <Flex align="center" gap={12}>
          <Avatar
            src={logoURL}
            style={{
              width: 40,
              minWidth: 40,
              height: 40,
              borderRadius: "50%",
              border: "1px solid var(--app-border)",
            }}
          >
            {companyName.charAt(0)}
          </Avatar>
          <div>
            <div
              title={companyName}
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
    title: t("pages.portfolios.columns.sector"),
    dataIndex: "sector",
    key: "sector",
    ellipsis: true,
    render: (sector: string) => (
      <div
        title={sector}
        style={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          color: Color.text.tertiary[600],
        }}
      >
        {sector}
      </div>
    ),
  },
  {
    dataIndex: "current_price",
    key: "price",
    title: t("pages.portfolios.columns.price"),
    align: "right",
    render: (_: unknown, record: PortfolioStock) => {
      const raw = record.current_price;
      const num = typeof raw === "number" ? raw : Number(raw);
      const displayText = Number.isFinite(num) ? `$${num.toFixed(2)}` : "-";
      const color = Number.isFinite(num) ? getValueColor(num) : null;

      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: t("pages.portfolios.columns.quantity"),
    dataIndex: "quantity",
    key: "quantity",
    align: "right",
  },
  {
    title: t("pages.portfolios.columns.value"),
    dataIndex: "value",
    key: "value",
    align: "right",
    render: (value: number) => `$${value?.toFixed(2)}`,
  },
  {
    title: t("pages.portfolios.columns.change"),
    dataIndex: "change",
    key: "change",
    align: "right",
    render: (value: number) => {
      const numValue = value ?? 0;
      const displayText = `${numValue.toFixed(2)}%`;
      const color = getValueColor(numValue);

      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <span>{displayText}</span>
      );
    },
  },
  {
    title: t("pages.portfolios.columns.targetPrice"),
    dataIndex: "analyst_rating",
    width: 120,
    key: "target_price",
    render: (rating: string | undefined) => {
      if (!rating || rating.trim() === "" || rating === "-") {
        return (
          <Flex justify="flex-end" align="center">
            <TextTableValue text="-" />
          </Flex>
        );
      }

      return (
        <Flex justify="center">
          <Tag color={getSignalTagColor(rating)} style={{ marginInlineEnd: 0 }}>
            {rating}
          </Tag>
        </Flex>
      );
    },
  },
  {
    title: t("pages.portfolios.columns.halalStatus"),
    dataIndex: "halal_status",
    key: "halal_status",
    align: "center",
    render: (halalStatus: string | undefined) => {
      if (!halalStatus || halalStatus === "-") {
        return <TextTableValue text="-" />;
      }

      const statusLower = halalStatus.toLowerCase().trim().replace(/-/g, "_");
      const bgColor =
        statusLower === "halal"
          ? Color.success[500]
          : statusLower === "not_halal" || statusLower === "not halal"
            ? Color.error[500]
            : statusLower === "doubtful"
              ? "#F79009"
              : Color.gray[400];

      const label =
        statusLower === "halal"
          ? String(t("pages.portfolios.halalStatus.halal"))
          : statusLower === "not_halal" || statusLower === "not halal"
            ? String(t("pages.portfolios.halalStatus.notHalal"))
            : halalStatus
                .replace(/[_-]/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase());

      return (
        <Flex justify="center">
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
            {label}
          </span>
        </Flex>
      );
    },
  },
  {
    title: t("pages.portfolios.columns.ranking"),
    dataIndex: "akinda_score",
    key: "ranking",
    align: "right",
    render: (ranking: string | number | undefined) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
  ...(showActions
    ? [
        {
          key: "actions",
          fixed: "right",
          align: "right",
          width: 65,
          render: (_, record) => (
            <TableActionButton
              icon={<TrashtIcon />}
              title={t("pages.portfolios.columns.delete")}
              onClick={() => onDeleteStock(record.id, record.ticker)}
            />
          ),
        } satisfies ColumnType<PortfolioStock>,
      ]
    : []),
];
