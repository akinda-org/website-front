import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { useParams } from "react-router-dom";
import { useBulkProfile } from "../../../../../../../../api/services/financial-integration.hooks";
import type { BulkProfileItem } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";
import { Link } from "react-router-dom";
import { formatNumberWithSuffix } from "../../Ownership/utils";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid var(--app-border)",
    backgroundColor: "var(--app-surface)",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  profileTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: "var(--app-text-muted)",
      borderBottom: "1px solid var(--app-border)",
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: "1px solid var(--app-border)",
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
    "& a": {
      color: "var(--app-brand)",
      fontWeight: 600,
      textDecoration: "none",
      "&:hover": {
        color: "var(--app-brand-muted)",
        textDecoration: "underline",
      },
    },
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: "var(--app-text-muted)",
  },
});

interface ProfileRow {
  key: string;
  attribute: string;
  [symbol: string]: string;
}

const ATTRIBUTE_MAP: Array<{ key: keyof BulkProfileItem; label: string }> = [
  { key: "companyName", label: "Company Name" },
  { key: "sector", label: "Sector" },
  { key: "industry", label: "Industry" },
  { key: "marketCap", label: "Market Cap" },
  { key: "enterpriseValue", label: "Enterprise Value" },
  { key: "employees", label: "Employees" },
];

// Attributes that should be formatted with suffix (B, M, K)
const SUFFIX_FORMAT_ATTRIBUTES = new Set(["marketCap", "enterpriseValue"]);

// Numeric attributes that should be formatted with spaces
const SPACES_FORMAT_ATTRIBUTES = new Set(["employees"]);

// Format number with spaces as thousands separator
const formatNumberWithSpaces = (
  value: string | number | null | undefined
): string => {
  if (value === null || value === undefined || value === "—") {
    return "—";
  }

  // Remove any existing formatting (commas, spaces, etc.)
  const cleanValue = String(value).replace(/[,\s]/g, "");

  // Check if it's a valid number
  const numValue = parseFloat(cleanValue);
  if (isNaN(numValue)) {
    return String(value);
  }

  // Format integer part with spaces
  const parts = cleanValue.split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1];

  // Add spaces every 3 digits from right to left
  let formatted = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  // Add decimal part if exists
  if (decimalPart) {
    formatted += "." + decimalPart;
  }

  return formatted;
};

export const ProfileTable = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "AAPL" } = useParams();
  const requestSymbols = [symbol.toUpperCase()];

  const { data, isLoading, error } = useBulkProfile(
    { symbols: requestSymbols },
    { refetchOnWindowFocus: false }
  );

  const profiles = (data?.data ?? []).filter((profile) =>
    Boolean(profile?.symbol)
  );

  const uniqueProfiles: BulkProfileItem[] = Array.from(
    new Map(profiles.map((profile) => [profile.symbol, profile])).values()
  );

  const tableData: ProfileRow[] = ATTRIBUTE_MAP.map(({ key, label }) => {
    const row: ProfileRow = { key: key, attribute: label };

    uniqueProfiles.forEach((profile) => {
      row[profile.symbol] = profile[key] ?? "—";
    });

    return row;
  }).filter((row) => uniqueProfiles.some((profile) => row[profile.symbol]));

  const columns: ColumnType<ProfileRow>[] = [
    {
      title: "",
      dataIndex: "attribute",
      key: "attribute",
      width: 140,
      fixed: "left",
      render: (text: string) => (
        <div
          style={{
            fontWeight: 600,
            color: "var(--app-text-heading)",
            textAlign: "left",
          }}
        >
          {text}
        </div>
      ),
    },
    ...uniqueProfiles.map((profile) => ({
      title: (
        <Link to={`/symbol/${profile.symbol}`}>{profile.symbol}</Link>
      ),
      dataIndex: profile.symbol,
      key: profile.symbol,
      width: 160,
      align: "left" as const,
      render: (value: string, record: ProfileRow) => {
        // Check if this attribute is numeric
        const attributeKey = ATTRIBUTE_MAP.find(
          (attr) => attr.label === record.attribute
        )?.key;

        if (!attributeKey) {
          return value;
        }

        // Format with suffix (B, M, K) for marketCap and enterpriseValue
        if (SUFFIX_FORMAT_ATTRIBUTES.has(attributeKey)) {
          // Convert string to number if needed
          if (value === null || value === undefined || value === "—") {
            return "—";
          }

          // Remove any existing formatting (commas, spaces, etc.)
          const cleanValue = String(value).replace(/[,\s]/g, "");
          const numValue = parseFloat(cleanValue);

          if (isNaN(numValue)) {
            return value;
          }

          return formatNumberWithSuffix(numValue);
        }

        // Format with spaces for employees
        if (SPACES_FORMAT_ATTRIBUTES.has(attributeKey)) {
          return formatNumberWithSpaces(value);
        }

        return value;
      },
    })),
  ];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={classes.stateMessage}>
          <Spin />
        </div>
      );
    }

    if (error) {
      return (
        <div className={classes.stateMessage}>
          {`Failed to load profile data: ${error.message}`}
        </div>
      );
    }

    if (!uniqueProfiles.length) {
      return (
        <div className={classes.stateMessage}>No profile data available.</div>
      );
    }

    return (
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={false}
        bordered
        scroll={{
          x: 200 * uniqueProfiles.length,
          ...(isMobile ? { y: 400 } : {}),
        }}
        size="middle"
        className={classes.profileTable}
      />
    );
  };

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Profile</h3>
      </div>

      {renderContent()}
    </div>
  );
};
