import type { ColumnsType } from "antd/es/table";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "antd";
import { Table } from "../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../assets/colors";
import { createUseStyles } from "react-jss";
import styles from "./HomeStockAnalysisSection.module.css";

const useStyles = createUseStyles({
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
  analysisText: {
    color: "#181d27",
    fontSize: "14px",
    lineHeight: "20px",
  },
  avatarCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
});

interface StockAnalysisData {
  key: string;
  icon: string;
  text: string;
}

const stockAnalysisData: StockAnalysisData[] = [
  {
    key: "1",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=eBay",
    text: "eBay: Unmissable Offers This Week",
  },
  {
    key: "2",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Walmart",
    text: "Walmart: Deals You Can't Ignore",
  },
  {
    key: "3",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Target",
    text: "Target: Special Discounts Just Launched",
  },
  {
    key: "4",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Amazon",
    text: "Amazon: The Whole Package, Long-Term Buy For This...",
  },
  {
    key: "5",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alibaba",
    text: "Alibaba: Exclusive Shopping Events",
  },
  {
    key: "6",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Newegg",
    text: "Newegg: Hot Tech Deals This Month",
  },
  {
    key: "7",
    icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=Target2",
    text: "Target: Special Discounts Just Launched",
  },
];

export const HomeStockAnalysisSection: React.FC = () => {
  const navigate = useNavigate();
  const classes = useStyles();

  const columns: ColumnsType<StockAnalysisData> = useMemo(
    () => [
      {
        title: "",
        key: "analysis",
        dataIndex: "text",
        render: (text: string, record: StockAnalysisData) => (
          <div className={classes.avatarCell}>
            <Avatar size={40} src={record.icon} />
            <span className={classes.analysisText}>{text}</span>
          </div>
        ),
      },
    ],
    [classes.avatarCell, classes.analysisText]
  );

  const handleViewAll = () => {
    navigate("/stock-analyses");
  };

  return (
    <div className={styles.container}>
      <Table
        title={() => (
          <div
            style={{
              padding: "20px 24px",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            Stock Analysis
          </div>
        )}
        bordered
        columns={columns}
        dataSource={stockAnalysisData}
        showHeader={false}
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
  );
};

