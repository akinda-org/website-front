import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../../../src/UI/components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../../src/assets/colors";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 24px",
    borderTop: `1px solid ${Color.border.secondary}`,
  },
  pageInfo: {
    fontSize: "14px",
    color: Color.text.quaternary["500"],
  },
  paginationButtons: {
    display: "flex",
    gap: "8px",
  },
  prevButton: {
    borderRadius: "8px",
    border: `1px solid ${Color.border.secondary}`,
    color: Color.text.quaternary["500"],
    backgroundColor: "white",
    "&:hover": {
      borderColor: Color.border.primary,
    },
    "&:disabled": {
      backgroundColor: "#f5f5f5",
      borderColor: Color.border.secondary,
      color: Color.text.quaternary["500"],
    },
  },
  nextButton: {
    borderRadius: "8px",
    border: `1px solid ${Color.brand.solid}`,
    color: Color.brand.solid,
    backgroundColor: "white",
    "&:hover": {
      backgroundColor: Color.brand.solid,
      color: "white",
    },
  },
});

// Mock data for Dividend Payout History
const mockDividendHistoryData = [
  // 2025 entries
  {
    key: "2025-1",
    year: "2025",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 16, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2025-2",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 14, 2025",
  },
  {
    key: "2025-3",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 14, 2025",
    recordDate: "Jan 15, 2025",
  },
  // 2024 entries
  {
    key: "2024-1",
    year: "2024",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 14, 2025",
    recordDate: "Jan 16, 2025",
  },
  {
    key: "2024-2",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 16, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2024-3",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2024-4",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 14, 2025",
  },
  // 2023 entries
  {
    key: "2023-1",
    year: "2023",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 14, 2025",
    recordDate: "Jan 16, 2025",
  },
  {
    key: "2023-2",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 16, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2023-3",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2023-4",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 14, 2025",
  },
  // 2022 entries
  {
    key: "2022-1",
    year: "2022",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 14, 2025",
    recordDate: "Jan 16, 2025",
  },
  {
    key: "2022-2",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 16, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2022-3",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 15, 2025",
  },
  {
    key: "2022-4",
    year: "",
    amount: "0.8300",
    adjAmount: "0.8300",
    dividendType: "Regular",
    frequency: "Quarterly",
    exDivDate: "Jan 15, 2025",
    recordDate: "Jan 14, 2025",
  },
];

export const DividendPayoutHistory = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockDividendHistoryData)[0]>[] = [
    {
      title: "Year",
      dataIndex: "year",
      key: "year",
      width: 387,
      render: (text: string) => <div>{text}</div>,
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: 120,
      render: (text: string) => <div>{text}</div>,
    },
    {
      title: "Adj. Amount",
      dataIndex: "adjAmount",
      key: "adjAmount",
      width: 120,
      render: (text: string) => <div>{text}</div>,
    },
    {
      title: "Dividend Type",
      dataIndex: "dividendType",
      key: "dividendType",
      width: 140,
    },
    {
      title: "Frequency",
      dataIndex: "frequency",
      key: "frequency",
      width: 120,
    },
    {
      title: "Ex-Div Date",
      dataIndex: "exDivDate",
      key: "exDivDate",
      width: 140,
    },
    {
      title: "Record Date",
      dataIndex: "recordDate",
      key: "recordDate",
      width: 140,
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Dividend Payout History</h3>
      </div>

      <Table
        columns={columns}
        dataSource={mockDividendHistoryData}
        pagination={false}
        bordered
        scroll={{ x: 900 }}
        size="middle"
      />
    </div>
  );
};
