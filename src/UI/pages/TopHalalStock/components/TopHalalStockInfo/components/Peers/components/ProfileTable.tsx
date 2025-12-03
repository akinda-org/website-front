import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
import { Spin } from "antd";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";
import { useParams } from "react-router-dom";
import { useBulkProfile } from "../../../../../../../../api/services/financial-integration.hooks";
import type { BulkProfileItem } from "../../../../../../../../api/services/financial-integration.type";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  profileTable: {
    "& .ant-table-thead > tr > th": {
      textAlign: "center",
      fontWeight: 600,
      fontSize: "12px",
      color: Color.text.quaternary["500"],
      borderBottom: `1px solid ${Color.border.secondary}`,
    },
    "& .ant-table-tbody > tr > td": {
      borderBottom: `1px solid ${Color.border.secondary}`,
      padding: "12px 16px",
    },
    "& .ant-table-tbody > tr:last-child > td": {
      borderBottom: "none",
    },
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: Color.text.quaternary["500"],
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
      width: 200,
      fixed: "left",
      render: (text: string) => (
        <div
          style={{
            fontWeight: 600,
            color: "#181d27",
            textAlign: "left",
          }}
        >
          {text}
        </div>
      ),
    },
    ...uniqueProfiles.map((profile) => ({
      title: profile.symbol,
      dataIndex: profile.symbol,
      key: profile.symbol,
      width: 160,
      align: "left" as const,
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
