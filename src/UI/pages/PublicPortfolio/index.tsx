import { Spin, Typography } from "antd";
import type { ColumnType } from "antd/es/table";
import dayjs from "dayjs";
import { Link, useLocation, useParams } from "react-router-dom";
import { usePublicPortfolio } from "../../../api/services/portfolio.hooks";
import type { PortfolioStock } from "../../../api/services/portfolio.type";
import Table from "../../components/CustomAntdComponents/Table";
import { Tag } from "../../components/Tag/Tag";
import { getSignalTagColor } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import styles from "./index.module.css";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { useAuth } from "../../../api/auth/AuthProvider";
import { READY_MADE_PORTFOLIO_HASH } from "../../../constants";
import { Paths } from "../../../router/paths";

const { Title, Text } = Typography;

// Helper function to determine if value is positive or negative and return color
const getValueColor = (value: string | number | undefined): string | null => {
  if (value === undefined || value === null) return null;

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

  // Parse numeric value
  const numValue = typeof value === "number" ? value : parseFloat(valueStr);
  if (isNaN(numValue)) return null;

  return numValue >= 0 ? "#10B981" : "#EF4444";
};

export default function PublicPortfolio() {
  const { hash } = useParams<{ hash?: string }>();
  const pathname = useLocation().pathname;
  const effectiveHash =
    pathname === Paths.READY_MADE_PORTFOLIO ? READY_MADE_PORTFOLIO_HASH : hash;
  const { data, isLoading, error } = usePublicPortfolio(effectiveHash);

  const columns: ColumnType<PortfolioStock>[] = [
    {
      title: "Ticker",
      dataIndex: "ticker",
      key: "ticker",
      render: (ticker) => (
        <Link to={`/symbol/${ticker}`}>
          <div style={{ color: "#7F56D9" }}>{ticker || "-"}</div>
        </Link>
      ),
    },
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      ellipsis: true,
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      ellipsis: true,
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Current Price",
      dataIndex: "current_price",
      key: "current_price",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Change",
      dataIndex: "change",
      key: "change",
      render: (value: number) => {
        // Handle undefined/null values and show 0 for zero values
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
      title: "Value",
      dataIndex: "value",
      key: "value",
      render: (value: number) => `$${value?.toFixed(2)}`,
    },
    {
      title: "Analyst Rating",
      dataIndex: "analyst_rating",
      key: "analyst_rating",
      render: (rating: string) =>
        rating ? (
          <Tag color={getSignalTagColor(rating)}>
            {rating
              .replace(/-/g, " ")
              .replace(/\b\w/g, (char: string) => char.toUpperCase())}
          </Tag>
        ) : (
          <Tag>–</Tag>
        ),
    },
    {
      title: "Added",
      dataIndex: "added_at",
      key: "added_at",
      render: (value: string) =>
        value ? dayjs(value).format("DD-MM-YYYY") : "—",
    },
  ];
  const { user } = useAuth();

  if (!user) {
    return <LockDisplay />;
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <Spin size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <Title level={3}>Error loading portfolio</Title>
          <Text type="danger">
            {error instanceof Error
              ? error.message
              : "Failed to load portfolio. The link may be invalid or expired."}
          </Text>
        </div>
      </div>
    );
  }

  if (!data || !data.success) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <Title level={3}>Portfolio not found</Title>
          <Text>
            The portfolio you're looking for doesn't exist or is no longer
            available.
          </Text>
        </div>
      </div>
    );
  }

  return (
    <>
      {data.portfolios && data.portfolios.length > 0 ? (
        <Table
          title={() => (
            <div className={styles.tableTitle}>{data.folder.name}</div>
          )}
          bordered
          scroll={{ x: 1000 }}
          columns={columns}
          dataSource={data.portfolios.map((stock) => ({
            ...stock,
            key: stock.id,
          }))}
          pagination={false}
        />
      ) : (
        <div className={styles.empty}>
          <Text type="secondary">This portfolio is empty.</Text>
        </div>
      )}
    </>
  );
}
