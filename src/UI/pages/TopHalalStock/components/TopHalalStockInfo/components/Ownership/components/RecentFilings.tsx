import React, { useMemo } from "react";
import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { createUseStyles } from "react-jss";
import type { SecFilingItem } from "../../../../../../../../api/services/financial-integration.type";
import { transformSecFilingData, type FilingData } from "../utils";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  tableTitle: {
    padding: 20,
    color: "var(--app-text-heading)",
  },
  cellText: {
    color: "var(--app-text-heading)",
    fontWeight: 500,
  },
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

interface RecentFilingsProps {
  data: SecFilingItem[];
  currentPrice: number;
  loading?: boolean;
}

export const RecentFilings: React.FC<RecentFilingsProps> = ({
  data,
  loading = false,
}) => {
  const classes = useStyles();
  const isMobile = useIsMobile();

  const filingsData: FilingData[] = useMemo(() => {
    return transformSecFilingData(data);
  }, [data]);

  const columns: ColumnsType<FilingData> = [
    {
      title: "Document",
      dataIndex: "document",
      key: "document",
      render: (text: string, record: FilingData) => (
        <a
          href={record.link || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className={classes.documentLink}
        >
          {text}
        </a>
      ),
    },
    {
      title: "Filling Date",
      dataIndex: "fillingDate",
      key: "fillingDate",
      // sorter: (a, b) =>
      //   new Date(a.fillingDate).getTime() - new Date(b.fillingDate).getTime(),
      render: (text: string) => (
        <span className={classes.cellText}>{text}</span>
      ),
    },
    {
      title: "Filling date price",
      dataIndex: "fillingDatePrice",
      key: "fillingDatePrice",
      // sorter: (a, b) => {
      //   const aPrice = parseFloat(
      //     a.fillingDatePrice.replace(/[$()]/g, "").split(" ")[0]
      //   );
      //   const bPrice = parseFloat(
      //     b.fillingDatePrice.replace(/[$()]/g, "").split(" ")[0]
      //   );
      //   return aPrice - bPrice;
      // },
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
      // sorter: (a, b) => {
      //   if (a.documentDate === "N/A" || b.documentDate === "N/A") return 0;
      //   return (
      //     new Date(a.documentDate).getTime() -
      //     new Date(b.documentDate).getTime()
      //   );
      // },
      render: (text: string) => (
        <span className={classes.cellText}>{text}</span>
      ),
    },
  ];

  return (
    <Table
      title={() => (
        <div className={classes.tableTitle}>Recent Filings</div>
      )}
      columns={columns}
      dataSource={filingsData}
      showHeader={true}
      bordered
      loading={loading}
      scroll={{ x: 600, ...(isMobile ? { y: 400 } : {}) }}
    />
  );
};
