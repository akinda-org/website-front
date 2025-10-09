import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../../../../assets/colors";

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
  guruName: {
    color: "#6B7280",
    fontWeight: "500",
  },
  sharesNumber: {
    color: "#6B7280",
    fontWeight: "500",
  },
  percentage: {
    color: "#6B7280",
    fontWeight: "500",
  },
  currentValue: {
    color: "#6B7280",
    fontWeight: "500",
  },
  weighting: {
    color: "#6B7280",
    fontWeight: "500",
  },
  fillingDate: {
    color: "#6B7280",
    fontWeight: "500",
  },
});

// Mock data for Top Fund Holders
const mockFundHoldersData = [
  {
    key: "1",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 16, 2025",
  },
  {
    key: "2",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 16, 2025",
  },
  {
    key: "3",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 15, 2025",
  },
  {
    key: "4",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "5",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "6",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "7",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "8",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "9",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
  {
    key: "10",
    guru: "Vanguard Group Inc",
    currentShares: "1235725689.725",
    sharesOutstanding: "9.30%",
    currentValue: "673925399.068",
    weightingPercentage: "4.69%",
    fillingDate: "Jan 14, 2025",
  },
];

export const TopFundHolders = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockFundHoldersData)[0]>[] = [
    {
      title: "Guru",
      dataIndex: "guru",
      key: "guru",
      width: 200,
      sorter: (a, b) => a.guru.localeCompare(b.guru),
      render: (text: string) => (
        <span className={classes.guruName}>{text}</span>
      ),
    },
    {
      title: "Current Shares",
      dataIndex: "currentShares",
      key: "currentShares",
      width: 180,
      sorter: (a, b) =>
        parseFloat(a.currentShares) - parseFloat(b.currentShares),
      render: (text: string) => (
        <span className={classes.sharesNumber}>{text}</span>
      ),
    },
    {
      title: "% of Shares Outstanding",
      dataIndex: "sharesOutstanding",
      key: "sharesOutstanding",
      width: 200,
      sorter: (a, b) =>
        parseFloat(a.sharesOutstanding) - parseFloat(b.sharesOutstanding),
      render: (text: string) => (
        <span className={classes.percentage}>{text}</span>
      ),
    },
    {
      title: "Current Value ($1000)",
      dataIndex: "currentValue",
      key: "currentValue",
      width: 200,
      sorter: (a, b) => parseFloat(a.currentValue) - parseFloat(b.currentValue),
      render: (text: string) => (
        <span className={classes.currentValue}>{text}</span>
      ),
    },
    {
      title: "% of Total Assets Managed (Weighting %)",
      dataIndex: "weightingPercentage",
      key: "weightingPercentage",
      width: 300,
      sorter: (a, b) =>
        parseFloat(a.weightingPercentage) - parseFloat(b.weightingPercentage),
      render: (text: string) => (
        <span className={classes.weighting}>{text}</span>
      ),
    },
    {
      title: "Filling Date",
      dataIndex: "fillingDate",
      key: "fillingDate",
      width: 140,
      sorter: (a, b) =>
        new Date(a.fillingDate).getTime() - new Date(b.fillingDate).getTime(),
      render: (text: string) => (
        <span className={classes.fillingDate}>{text}</span>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Top Fund Holders</h3>
      </div>

      <Table
        columns={columns}
        dataSource={mockFundHoldersData}
        pagination={{
          current: 1,
          total: 40,
          pageSize: 10,
          showTotal: (total, range) =>
            `Page ${Math.ceil(range[0] / 10)} of ${Math.ceil(total / 10)}`,
          showSizeChanger: false,
          showQuickJumper: false,
        }}
        bordered
        scroll={{ x: 1200 }}
        size="middle"
      />
    </div>
  );
};
