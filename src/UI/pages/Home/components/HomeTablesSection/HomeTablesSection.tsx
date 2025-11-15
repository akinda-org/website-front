import type { ColumnsType } from "antd/es/table";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Flex } from "antd";
import { Table } from "../../../../components/CustomAntdComponents/Table";
import { TextTableValue } from "../../../../components/TableValues/TextTableValue/TextTableValue";
import { Color } from "../../../../../assets/colors";
import { PathGenerators } from "../../../../../router/paths";
import { createUseStyles } from "react-jss";
import { HomeStockAnalysisSection } from "../HomeStockAnalysisSection";
import styles from "./HomeTablesSection.module.css";

const useStyles = createUseStyles({
  symbolLink: {
    color: Color.brand.solid,
    cursor: "pointer",
    "&:hover": {
      textDecoration: "underline",
    },
  },
  changePositive: {
    color: "#10B981",
    fontWeight: "500",
  },
  changeNegative: {
    color: "#EF4444",
    fontWeight: "500",
  },
  viewAllLink: {
    color: Color.brand.solid,
    cursor: "pointer",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

interface StockTableData {
  key: string;
  symbol: string;
  name: string;
  price: string;
  change: string;
  changeValue: number; // для определения положительного/отрицательного
}

const stocksData: StockTableData[] = [
  {
    key: "1",
    symbol: "HTO",
    name: "SJW Group",
    price: "$6.27",
    change: "203.41%",
    changeValue: 203.41,
  },
  {
    key: "2",
    symbol: "HTO",
    name: "SJW Group",
    price: "$6.27",
    change: "-23.41%",
    changeValue: -23.41,
  },
  {
    key: "3",
    symbol: "HTO",
    name: "ABC Corporation",
    price: "$4.50",
    change: "15.00%",
    changeValue: 15.0,
  },
  {
    key: "4",
    symbol: "HTO",
    name: "XYZ Industries",
    price: "$8.75",
    change: "32.50%",
    changeValue: 32.5,
  },
  {
    key: "5",
    symbol: "HTO",
    name: "Tech Innovations",
    price: "$12.30",
    change: "-10.20%",
    changeValue: -10.2,
  },
  {
    key: "6",
    symbol: "HTO",
    name: "Future Solutions",
    price: "$5.90",
    change: "28.00%",
    changeValue: 28.0,
  },
  {
    key: "7",
    symbol: "HTO",
    name: "Global Dynamics",
    price: "$7.45",
    change: "5.75%",
    changeValue: 5.75,
  },
  {
    key: "8",
    symbol: "HTO",
    name: "NextGen Tech",
    price: "$9.99",
    change: "-1.50%",
    changeValue: -1.5,
  },
];

export const HomeTablesSection: React.FC = () => {
  const navigate = useNavigate();
  const classes = useStyles();

  const columns: ColumnsType<StockTableData> = useMemo(
    () => [
      {
        title: "Symbol",
        dataIndex: "symbol",
        key: "symbol",
        width: "80",
        render: (symbol: string) => (
          <div
            className={classes.symbolLink}
            onClick={() => navigate(PathGenerators.SYMBOL(symbol))}
          >
            <TextTableValue color={Color.brand.solid} text={symbol || "-"} />
          </div>
        ),
      },
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        ellipsis: true,
        render: (name: string) => <div title={name || "-"}>{name || "-"}</div>,
      },
      {
        title: "Price",
        dataIndex: "price",
        key: "price",
        render: (price: string) => <TextTableValue text={price || "-"} />,
      },
      {
        title: "Change",
        dataIndex: "change",
        key: "change",
        render: (change: string, record: StockTableData) => {
          const isPositive = record.changeValue >= 0;
          const changeClass = isPositive
            ? classes.changePositive
            : classes.changeNegative;

          return <span className={changeClass}>{change || "-"}</span>;
        },
      },
    ],
    [
      classes.symbolLink,
      classes.changePositive,
      classes.changeNegative,
      navigate,
    ]
  );

  const handleViewAll = () => {
    navigate("/top-halal-stocks");
  };

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <Flex wrap="wrap" gap={24} className={styles.tablesWrapper}>
          <div className={styles.stockAnalysisWrapper}>
            <HomeStockAnalysisSection />
          </div>
          <div className={styles.stocksTableWrapper}>
            <Table
              title={() => (
                <div
                  style={{
                    padding: "20px 24px",
                    fontWeight: 600,
                    fontSize: "18px",
                  }}
                >
                  Top Halal Stocks
                </div>
              )}
              bordered
              scroll={{ x: 800 }}
              columns={columns}
              dataSource={stocksData}
              showHeader={true}
              pagination={false}
              footer={() => (
                <div style={{ padding: "16px 24px", textAlign: "right" }}>
                  <a
                    className={classes.viewAllLink}
                    onClick={handleViewAll}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleViewAll();
                      }
                    }}
                    tabIndex={0}
                    role="button"
                  >
                    View all
                  </a>
                </div>
              )}
            />
          </div>
        </Flex>
      </div>
    </div>
  );
};
