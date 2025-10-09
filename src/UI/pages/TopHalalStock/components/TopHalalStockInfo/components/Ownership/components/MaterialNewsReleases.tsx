import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  documentLink: {
    color: "#2563EB",
    textDecoration: "none",
    "&:hover": {
      textDecoration: "underline",
    },
  },
  priceChange: {
    fontWeight: "500",
  },
  positiveChange: {
    color: "#10B981",
  },
  negativeChange: {
    color: "#EF4444",
  },
});

interface FilingData {
  key: string;
  document: string;
  fillingDate: string;
  fillingDatePrice: string;
  documentDate: string;
}

const filingsData: FilingData[] = [
  {
    key: "1",
    document: "B of A Secur...",
    fillingDate: "Jan 16, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 16, 2025",
  },
  {
    key: "2",
    document: "Tigress Fina...",
    fillingDate: "Jan 15, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 15, 2025",
  },
  {
    key: "3",
    document: "Oppenheimer",
    fillingDate: "Jan 14, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 14, 2025",
  },
  {
    key: "4",
    document: "Truist Securi...",
    fillingDate: "Jan 13, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 13, 2025",
  },
  {
    key: "5",
    document: "Baird",
    fillingDate: "Jan 12, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 12, 2025",
  },
  {
    key: "6",
    document: "JP Morgan",
    fillingDate: "Jan 11, 2025",
    fillingDatePrice: "$433 (-19.26%)",
    documentDate: "Jan 11, 2025",
  },
  {
    key: "7",
    document: "Goldman Sachs",
    fillingDate: "Jan 10, 2025",
    fillingDatePrice: "$433 (-19.26%)",
    documentDate: "Jan 10, 2025",
  },
  {
    key: "8",
    document: "Morgan Stanley",
    fillingDate: "Jan 9, 2025",
    fillingDatePrice: "$433 (-19.26%)",
    documentDate: "Jan 9, 2025",
  },
  {
    key: "9",
    document: "Credit Suisse",
    fillingDate: "Jan 8, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "Jan 8, 2025",
  },
  {
    key: "10",
    document: "Deutsche Bank",
    fillingDate: "Jan 7, 2025",
    fillingDatePrice: "$433 (+19.26%)",
    documentDate: "N/A",
  },
];

export const MaterialNewsReleases = () => {
  const classes = useStyles();

  const columns: ColumnsType<FilingData> = [
    {
      title: "Document",
      dataIndex: "document",
      key: "document",
      render: (text: string) => (
        <a href="#" className={classes.documentLink}>
          {text}
        </a>
      ),
    },
    {
      title: "Filling Date",
      dataIndex: "fillingDate",
      key: "fillingDate",
      sorter: (a, b) =>
        new Date(a.fillingDate).getTime() - new Date(b.fillingDate).getTime(),
      render: (text: string) => (
        <span style={{ color: "#6B7280", fontWeight: "500" }}>{text}</span>
      ),
    },
    {
      title: "Filling date price",
      dataIndex: "fillingDatePrice",
      key: "fillingDatePrice",
      sorter: (a, b) => {
        const aPrice = parseFloat(
          a.fillingDatePrice.replace(/[$()]/g, "").split(" ")[0]
        );
        const bPrice = parseFloat(
          b.fillingDatePrice.replace(/[$()]/g, "").split(" ")[0]
        );
        return aPrice - bPrice;
      },
      render: (text: string) => {
        const isPositive = text.includes("+");
        const changeClass = isPositive
          ? classes.positiveChange
          : classes.negativeChange;

        return (
          <span className={`${classes.priceChange} ${changeClass}`}>
            {text}
          </span>
        );
      },
    },
    {
      title: "Document Date",
      dataIndex: "documentDate",
      key: "documentDate",
      sorter: (a, b) => {
        if (a.documentDate === "N/A" || b.documentDate === "N/A") return 0;
        return (
          new Date(a.documentDate).getTime() -
          new Date(b.documentDate).getTime()
        );
      },
      render: (text: string) => (
        <span style={{ color: "#6B7280", fontWeight: "500" }}>{text}</span>
      ),
    },
  ];

  return (
    <Table
      title={() => <div style={{ padding: 20 }}>MaterialNewsReleases</div>}
      columns={columns}
      dataSource={filingsData}
      showHeader={true}
      bordered
      pagination={false}
    />
  );
};
