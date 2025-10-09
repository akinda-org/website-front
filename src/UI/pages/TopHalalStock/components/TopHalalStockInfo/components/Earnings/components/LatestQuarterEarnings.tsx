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
    key: "eps-normalized",
    label: "EPS Normalized Actual",
    value: "$1.59 (Beat by $0.23)",
  },
  {
    key: "eps-gaap",
    label: "EPS GAAP Actual",
    value: "$1.59 (Beat by $0.23)",
  },
  {
    key: "revenue-actual",
    label: "Revenue Actual",
    value: "$55.67B",
  },
  {
    key: "revenue-surprise",
    label: "Revenue Surprise",
    value: "Beat by $546.1M",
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

      // Check if text starts with "Beat by"
      if (text.startsWith("Beat by")) {
        return (
          <span style={{ color: "#8B5CF6", fontWeight: "500" }}>{text}</span>
        );
      }

      return (
        <span style={{ color: "#6B7280", fontWeight: "500" }}>{text}</span>
      );
    },
  },
];

export const LatestQuarterEarnings = () => {
  return (
    <Table
      title={() => <div style={{ padding: 20 }}>Latest Quarter's Earnings</div>}
      columns={columns}
      dataSource={earningsData}
      pagination={false}
      showHeader={true}
      bordered
    />
  );
};
