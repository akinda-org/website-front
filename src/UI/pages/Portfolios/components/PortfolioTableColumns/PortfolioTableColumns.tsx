import { Avatar, Flex } from "antd";
import type { ColumnType } from "antd/es/table";
import type { PortfolioStock } from "../../../../../api/services/portfolio.type";
import { TrashtIcon } from "../../../../../assets/icons";
import { Color } from "../../../../../assets/colors";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { TableActionButton } from "../../../../components/TableValues/TableActionButton/TableActionButton";
import { Tag } from "../../../../components/Tag/Tag";
import { Link } from "react-router-dom";

interface GetPortfolioColumnsParams {
  onDeleteStock: (
    stockId: string,
    ticker?: PortfolioStock["ticker"]
  ) => void | Promise<void>;
  showActions?: boolean;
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
}: GetPortfolioColumnsParams): ColumnType<PortfolioStock>[] => [
  {
    title: "Company",
    dataIndex: "company",
    key: "company",
    ellipsis: true,
    width: 240,
    render: (_company: string, record: PortfolioStock) => {
      const companyName = record.company || "-";
      const symbol = record.ticker || "-";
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
    ellipsis: true,
    render: (sector: string) => <TextTableValue text={sector || "-"} />,
  },
  {
    dataIndex: "current_price",
    key: "price",
    title: "Price",
    render: (price: number) => {
      const displayText = price ? `$${price.toFixed(2)}` : "-";
      const color = getValueColor(price);

      return color ? (
        <span style={{ color, fontWeight: "500" }}>{displayText}</span>
      ) : (
        <TextTableValue text={displayText} />
      );
    },
  },
  {
    title: "Quantity",
    dataIndex: "quantity",
    key: "quantity",
  },
  {
    title: "Value",
    dataIndex: "value",
    key: "value",
    render: (value: number) => `$${value?.toFixed(2)}`,
  },
  {
    title: "Change",
    dataIndex: "change",
    key: "change",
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
    title: "Target Price",
    dataIndex: "target_price",
    key: "target_price",
    render: (value: number | undefined) =>
      typeof value === "number" ? `$${value.toFixed(2)}` : "-",
  },
  {
    title: "Halal Status",
    dataIndex: "halal_status",
    key: "halal_status",
    render: (halalStatus: string | undefined) => {
      if (!halalStatus || halalStatus === "-") {
        return <TextTableValue text="-" />;
      }

      const statusLower = halalStatus.toLowerCase();
      const isHalal = statusLower === "halal";

      return (
        <Tag color={isHalal ? "#10B981" : "#EF4444"}>
          {halalStatus.charAt(0).toUpperCase() + halalStatus.slice(1)}
        </Tag>
      );
    },
  },
  {
    title: "Ranking",
    dataIndex: "ranking",
    key: "ranking",
    render: (ranking: string | number | undefined) => (
      <TextTableValue text={ranking ? String(ranking) : "-"} />
    ),
  },
  ...(showActions
    ? [
        {
          key: "actions",
          fixed: "right",
          width: 65,
          render: (_, record) => (
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              onClick={() => onDeleteStock(record.id, record.ticker)}
            />
          ),
        } satisfies ColumnType<PortfolioStock>,
      ]
    : []),
];
