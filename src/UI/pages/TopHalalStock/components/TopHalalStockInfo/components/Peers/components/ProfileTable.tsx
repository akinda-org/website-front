import { createUseStyles } from "react-jss";
import type { ColumnType } from "antd/es/table";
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
});

// Mock data for profile comparison
const mockProfileData = [
  {
    key: "1",
    attribute: "Company Name",
    amzn: "Amazon",
    msft1: "Microsoft Corporation",
    msft2: "Microsoft Corporation",
    msft3: "Microsoft Corporation",
    msft4: "Microsoft Corporation",
  },
  {
    key: "2",
    attribute: "Sector",
    amzn: "Consumer Discretionary",
    msft1: "Information Technol...",
    msft2: "Information Technol...",
    msft3: "Information Technol...",
    msft4: "Information Technol...",
  },
  {
    key: "3",
    attribute: "Industry",
    amzn: "Internet Retail",
    msft1: "Systems Software",
    msft2: "Systems Software",
    msft3: "Systems Software",
    msft4: "Systems Software",
  },
  {
    key: "4",
    attribute: "Market Cap",
    amzn: "1.52T",
    msft1: "3.26T",
    msft2: "3.26T",
    msft3: "3.26T",
    msft4: "3.26T",
  },
  {
    key: "5",
    attribute: "Enterprise Value",
    amzn: "1.58T",
    msft1: "3.29T",
    msft2: "3.29T",
    msft3: "3.29T",
    msft4: "3.29T",
  },
  {
    key: "6",
    attribute: "Employees",
    amzn: "1,540,000",
    msft1: "228,000",
    msft2: "228,000",
    msft3: "228,000",
    msft4: "228,000",
  },
  {
    key: "7",
    attribute: "SA Analysts Covering",
    amzn: "28",
    msft1: "34",
    msft2: "34",
    msft3: "34",
    msft4: "34",
  },
  {
    key: "8",
    attribute: "Wall Street Analysts",
    amzn: "52",
    msft1: "60",
    msft2: "60",
    msft3: "60",
    msft4: "60",
  },
];

export const ProfileTable = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockProfileData)[0]>[] = [
    {
      title: "",
      dataIndex: "attribute",
      key: "attribute",
      width: 180,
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
    {
      title: "AMZN",
      dataIndex: "amzn",
      key: "amzn",
      width: 140,
      align: "left",
      render: (text: string) => (
        <div
          style={{
            color: Color.brand.solid,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft1",
      key: "msft1",
      width: 140,
      align: "left",
      render: (text: string) => (
        <div
          style={{
            color: Color.brand.solid,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft2",
      key: "msft2",
      width: 140,
      align: "left",
      render: (text: string) => (
        <div
          style={{
            color: Color.brand.solid,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft3",
      key: "msft3",
      width: 140,
      align: "left",
      render: (text: string) => (
        <div
          style={{
            color: Color.brand.solid,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft4",
      key: "msft4",
      width: 140,
      align: "left",
      render: (text: string) => (
        <div
          style={{
            color: Color.brand.solid,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {text}
        </div>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Profile</h3>
      </div>

      <Table
        columns={columns}
        dataSource={mockProfileData}
        pagination={false}
        bordered
        scroll={{ x: 800 }}
        size="middle"
        className={classes.profileTable}
      />
    </div>
  );
};
