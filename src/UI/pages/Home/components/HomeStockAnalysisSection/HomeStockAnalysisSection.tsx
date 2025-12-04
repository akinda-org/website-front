import type { ColumnsType } from "antd/es/table";
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "antd";
import { Table } from "../../../../components/CustomAntdComponents/Table";
import { Color } from "../../../../../assets/colors";
import { createUseStyles } from "react-jss";
import styles from "./HomeStockAnalysisSection.module.css";
import { useStockAnalyses } from "../../../../../api/services/stock-analysis.hooks";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";
import { UserIcon } from "../../../../../assets/icons";
import { Link } from "react-router-dom";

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
    color: "rgb(127, 86, 217)",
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
  icon: React.ReactNode;
  text: string;
  link: string;
}

export const HomeStockAnalysisSection: React.FC = () => {
  const navigate = useNavigate();
  const classes = useStyles();

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses({
    page: 1,
    limit: 10,
  });

  // Transform API data to table format
  const stockAnalysisData: StockAnalysisData[] = useMemo(() => {
    if (!stockAnalysesResponse?.data) return [];

    return stockAnalysesResponse.data.map((analysis: StockAnalysis) => {
      // Generate avatar icon based on company or given_by

      return {
        key: analysis.id,
        icon: <UserIcon />,
        text: analysis.title || "-",
        link: `/report-detail/${analysis?.report_id}`,
      };
    });
  }, [stockAnalysesResponse?.data]);

  const columns: ColumnsType<StockAnalysisData> = useMemo(
    () => [
      {
        title: "",
        key: "text",
        dataIndex: "text",
        render: (text: string, record: StockAnalysisData) => (
          <div className={classes.avatarCell}>
            <Avatar size={40} src={record.icon} />
            <Link to={record.link}>
              <span className={classes.analysisText}>{text}</span>
            </Link>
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
        loading={isLoading}
        locale={{
          emptyText: error
            ? `Error loading data: ${error.message}`
            : "No stock analyses available",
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
  );
};
