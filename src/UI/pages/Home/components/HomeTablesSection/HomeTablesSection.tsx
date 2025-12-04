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
import { useTopHalalStocks } from "../../../../../api/services/top-halal-stocks.hooks";
import type { TopHalalStockData } from "../../../../../api/services/top-halal-stocks.type";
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

export const HomeTablesSection: React.FC = () => {
  const navigate = useNavigate();
  const classes = useStyles();

  const { data, isLoading, error } = useTopHalalStocks({
    limit: 10,
    offset: 0,
  });

  const stocksData: StockTableData[] = useMemo(() => {
    if (!data?.data) return [];

    return data?.data?.slice(0, 10).map((item: TopHalalStockData) => {
      // Use top-level companyProfile first, fallback to financialData
      const companyProfile =
        item.companyProfile || item.financialData?.companyProfile || {};
      const price = companyProfile?.price
        ? `$${parseFloat(companyProfile.price).toFixed(2)}`
        : "—";
      // Use top-level changePercentage
      const changePercentage = item.changePercentage ?? 0;
      const change = `${
        changePercentage >= 0 ? "+" : ""
      }${changePercentage.toFixed(2)}%`;
      const name = companyProfile?.companyName || "—";

      return {
        key: item.symbol,
        symbol: item.symbol,
        name,
        price,
        change,
        changeValue: changePercentage,
      };
    });
  }, [data?.data]);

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
        width: "80",
        render: (name: string) => <div title={name || "-"}>{name || "-"}</div>,
      },
      {
        title: "Price",
        dataIndex: "price",
        key: "price",
        width: "80",
        render: (price: string) => <TextTableValue text={price || "-"} />,
      },
      {
        title: "Change",
        dataIndex: "change",
        key: "change",
        width: "80",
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
              scroll={{ x: 300 }}
              columns={columns}
              dataSource={stocksData}
              showHeader={true}
              pagination={false}
              loading={isLoading}
              locale={{
                emptyText: error
                  ? `Error loading stocks: ${error.message}`
                  : "No stocks data available",
              }}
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
