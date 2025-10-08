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
  financialTable: {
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
  valueCell: {
    textAlign: "right",
    fontSize: "14px",
    fontWeight: 500,
    color: "#181d27",
  },
});

// Mock data for Balance Sheet (MRQ) table
const mockBalanceSheetData = [
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
  {
    key: "1",
    attribute: "Revenue",
    amzn: "55.78B",
    msft1: "55.78B",
    msft2: "55.78B",
    msft3: "55.78B",
    msft4: "55.78B",
    msft5: "55.78B",
    msft6: "55.78B",
    msft7: "55.78B",
  },
];

export const BalanceSheetTable = () => {
  const classes = useStyles();

  const columns: ColumnType<(typeof mockBalanceSheetData)[0]>[] = [
    {
      title: "",
      dataIndex: "attribute",
      key: "attribute",
      width: 200,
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
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft1",
      key: "msft1",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft2",
      key: "msft2",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft3",
      key: "msft3",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft4",
      key: "msft4",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft5",
      key: "msft5",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft6",
      key: "msft6",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
    {
      title: "MSFT",
      dataIndex: "msft7",
      key: "msft7",
      width: 100,
      align: "right",
      render: (value: string) => (
        <div className={classes.valueCell}>{value}</div>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Balance Sheet (MRQ)</h3>
      </div>

      <Table
        columns={columns}
        dataSource={mockBalanceSheetData}
        pagination={false}
        bordered
        scroll={{ x: 900 }}
        size="middle"
        className={classes.financialTable}
      />
    </div>
  );
};
