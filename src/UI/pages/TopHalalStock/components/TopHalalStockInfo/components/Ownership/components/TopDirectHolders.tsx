import { useMemo } from "react";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";
import { useInsiderTrading } from "../../../../../../../../api/services/financial-integration.hooks";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
    display: "grid",
    gridTemplateColumns: "minmax(200px, 2fr) minmax(200px, 1fr)",
    gap: "32px",
    alignItems: "flex-start",
    "@media (max-width: 1250px)": {
      gridTemplateColumns: "1fr",
    },
  },
  tableContainer: {
    padding: "20px 24px 16px 24px",
    "@media (max-width: 991px)": {
      padding: "16px",
    },
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: "0 0 16px 0",
    "@media (max-width: 991px)": {
      fontSize: "16px",
      lineHeight: "24px",
      margin: "0 0 12px 0",
    },
  },
  chartContainer: {
    padding: "20px 24px 16px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "24px",
    alignSelf: "center",
    "@media (max-width: 991px)": {
      padding: "16px",
      gap: "16px",
      borderTop: "1px solid var(--app-border)",
      justifySelf: "start",
    },
  },
  holderName: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    "@media (max-width: 991px)": {
      fontSize: "12px",
    },
  },
  position: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    "@media (max-width: 991px)": {
      fontSize: "12px",
    },
  },
  shares: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    "@media (max-width: 991px)": {
      fontSize: "12px",
    },
  },
  reportDate: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
    "@media (max-width: 991px)": {
      fontSize: "12px",
    },
  },
  disclaimer: {
    gridColumn: "1 / -1",
    padding: "16px 24px",
    borderTop: "1px solid var(--app-border)",
    fontSize: "12px",
    color: "var(--app-text-heading)",
    lineHeight: "18px",
    "@media (max-width: 991px)": {
      padding: "12px 16px",
      fontSize: "11px",
      lineHeight: "16px",
    },
  },
  disclaimerLink: {
    color: "#2563EB",
    textDecoration: "none",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

interface TopDirectHolderRow {
  key: string;
  holder: string;
  position: string;
  shares: string;
  sharesValue: number | null;
  reportDate: string;
  reportDateRaw: string | null;
  sourceUrl?: string;
}

const formatNumber = (value?: number | null) => {
  if (value === undefined || value === null) {
    return "—";
  }

  if (Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US").format(value);
};

const formatDate = (value?: string | null) => {
  if (!value) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch (error) {
    return value;
  }
};

export const TopDirectHolders = ({ symbol = "AAPL" }: { symbol?: string }) => {
  const classes = useStyles();
  const isMobile = useIsMobile();

  const { data, isLoading, error } = useInsiderTrading(
    { symbol, page: 0, limit: 10 },
    { refetchOnWindowFocus: false }
  );

  const tableData = useMemo<TopDirectHolderRow[]>(() => {
    if (!data?.data?.length) {
      return [];
    }

    return data.data.map((item, index) => ({
      key: `${item.reportingCik}-${item.filingDate}-${index}`,
      holder: item.reportingName || "—",
      position: item.typeOfOwner || "—",
      shares: formatNumber(item.securitiesOwned),
      sharesValue: Number.isFinite(item.securitiesOwned)
        ? item.securitiesOwned
        : null,
      reportDate: formatDate(item.filingDate),
      reportDateRaw: item.filingDate ?? null,
      sourceUrl: item.url,
    }));
  }, [data?.data]);

  const columns: ColumnType<TopDirectHolderRow>[] = useMemo(
    () => [
      {
        title: "Holder",
        dataIndex: "holder",
        key: "holder",
        width: isMobile ? 150 : 200,
        // sorter: (a, b) => a.holder.localeCompare(b.holder),
        render: (text: string) => (
          <span className={classes.holderName}>{text}</span>
        ),
      },
      {
        title: "Position",
        dataIndex: "position",
        key: "position",
        width: isMobile ? 100 : 120,
        // sorter: (a, b) => a.position.localeCompare(b.position),
        render: (text: string) => (
          <span className={classes.position}>{text}</span>
        ),
      },
      {
        title: "Shares",
        dataIndex: "shares",
        key: "shares",
        width: isMobile ? 100 : 150,
        // sorter: (a, b) => (a.sharesValue ?? 0) - (b.sharesValue ?? 0),
        render: (text: string) => (
          <span className={classes.shares}>{text}</span>
        ),
      },
      {
        title: "Report date",
        dataIndex: "reportDate",
        key: "reportDate",
        width: isMobile ? 110 : 140,
        // sorter: (a, b) => {
        //   const dateA = a.reportDateRaw ? new Date(a.reportDateRaw).getTime() : 0;
        //   const dateB = b.reportDateRaw ? new Date(b.reportDateRaw).getTime() : 0;
        //   return dateA - dateB;
        // },
        render: (text: string) => (
          <span className={classes.reportDate}>{text}</span>
        ),
      },
    ],
    [isMobile, classes]
  );

  const ownershipData = useMemo(() => {
    if (!tableData.length) {
      return [];
    }

    // Группируем держателей по имени и суммируем их акции
    const holderMap = new Map<string, number>();

    tableData.forEach((holder) => {
      const holderName = holder.holder;
      const sharesValue = holder.sharesValue ?? 0;

      if (holderMap.has(holderName)) {
        holderMap.set(holderName, holderMap.get(holderName)! + sharesValue);
      } else {
        holderMap.set(holderName, sharesValue);
      }
    });

    // Преобразуем Map в массив и сортируем по количеству акций (по убыванию)
    const groupedHolders = Array.from(holderMap.entries())
      .map(([name, sharesValue]) => ({
        name,
        sharesValue,
      }))
      .sort((a, b) => b.sharesValue - a.sharesValue);

    const totalShares = groupedHolders.reduce(
      (sum, holder) => sum + holder.sharesValue,
      0
    );

    if (!totalShares) {
      return [];
    }

    const colors = [
      "#10B981",
      "#2563EB",
      "#8B5CF6",
      "#F97316",
      "#EC4899",
      "#F59E0B",
      "#EF4444",
      "#06B6D4",
      "#84CC16",
      "#A855F7",
    ];

    return groupedHolders.map((holder, index) => ({
      name: holder.name,
      value: Number(((holder.sharesValue / totalShares) * 100)?.toFixed(2)),
      color: colors[index % colors.length],
    }));
  }, [tableData]);

  return (
    <div className={classes.container}>
      <div className={classes.tableContainer}>
        <h3 className={classes.title}>Top Direct Holders</h3>
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          bordered
          scroll={{
            x: isMobile ? 460 : 600,
            ...(isMobile ? { y: 400 } : {}),
          }}
          size={isMobile ? "small" : "middle"}
          loading={isLoading}
          locale={{
            emptyText: error
              ? `Error loading direct holders: ${error.message}`
              : "No direct holder data available",
          }}
        />
      </div>

      {ownershipData.length > 0 ? (
        <div className={classes.chartContainer}>
          <PieChartComponent data={ownershipData} />
        </div>
      ) : null}

      <div className={classes.disclaimer}>
        * Please note that the shares above only reflect shares from the fund
        portfolio and the institutional portfolio. Shares from the personal
        portfolio are excluded from this Institutional Ownership Page. See these
        insiders' latest transactions{" "}
        <a href="#" className={classes.disclaimerLink}>
          here
        </a>{" "}
        on Insider Page.
      </div>
    </div>
  );
};
