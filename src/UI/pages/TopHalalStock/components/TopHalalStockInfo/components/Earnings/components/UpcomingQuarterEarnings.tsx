import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";

interface EarningsData {
  key: string;
  label: string;
  value: string;
}

const earningsData: EarningsData[] = [
  {
    key: "announce-date",
    label: "Announce Date",
    value: "Jan 16, 2025",
  },
  {
    key: "eps-normalized-estimate",
    label: "EPS Normalized Estimate",
    value: "$1.59 (Beat by $0.23)",
  },
  {
    key: "eps-gaap-estimate",
    label: "EPS GAAP Estimate",
    value: "$1.59 (Beat by $0.23)",
  },
  {
    key: "revenue-estimate",
    label: "Revenue Estimate",
    value: "$55.67B",
  },
  {
    key: "eps-revisions",
    label: "EPS Revisions",
    value: "↑ 20%",
  },
];

const columns: ColumnsType<EarningsData> = [
  {
    title: "Label",
    dataIndex: "label",
    key: "label",
    render: (text: string) => (
      <span style={{ color: "#6B7280", fontWeight: "500" }}>{text}</span>
    ),
  },
  {
    title: "Value",
    dataIndex: "value",
    key: "value",
    render: (text: string) => {
      // Check if the text contains "Beat by" to apply special styling
      if (text.includes("Beat by")) {
        const parts = text.split("(Beat by");
        const mainValue = parts[0];
        const beatText = `(Beat by${parts[1]}`;

        return (
          <span style={{ color: "#6B7280", fontWeight: "500" }}>
            {mainValue}
            <span style={{ color: "#8B5CF6" }}>{beatText}</span>
          </span>
        );
      }

      // Check if text starts with "↑" for EPS Revisions
      if (text.startsWith("↑")) {
        return (
          <span style={{ color: "#10B981", fontWeight: "500" }}>{text}</span>
        );
      }

      return (
        <span style={{ color: "#6B7280", fontWeight: "500" }}>{text}</span>
      );
    },
  },
];

export const UpcomingQuarterEarnings = () => {
  return (
    <Table
      title={() => (
        <div style={{ padding: 20 }}>Upcoming Quarter's Earnings</div>
      )}
      columns={columns}
      dataSource={earningsData}
      pagination={false}
      showHeader={true}
      bordered
    />
  );
};
