import React, { useMemo } from "react";
import type { ColumnType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";
import Table from "../../../../../../../components/CustomAntdComponents/Table";
import { useBeneficialOwnership } from "../../../../../../../../api/services/financial-integration.hooks";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 24px",
    borderTop: "1px solid var(--app-border)",
  },
  pageInfo: {
    fontSize: "14px",
    color: "var(--app-text-heading)",
  },
  paginationButtons: {
    display: "flex",
    gap: "8px",
  },
  prevButton: {
    borderRadius: "8px",
    border: "1px solid var(--app-border)",
    color: "var(--app-text-heading)",
    backgroundColor: "var(--app-surface)",
    "&:hover": {
      borderColor: "var(--app-border)",
    },
    "&:disabled": {
      backgroundColor: "var(--app-surface-muted)",
      borderColor: "var(--app-border)",
      color: "var(--app-text-heading)",
    },
  },
  nextButton: {
    borderRadius: "8px",
    border: "1px solid var(--app-brand)",
    color: "var(--app-brand)",
    backgroundColor: "var(--app-surface)",
    "&:hover": {
      backgroundColor: "var(--app-brand)",
      color: "#ffffff",
    },
  },
  guruName: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  sharesNumber: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  percentage: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  currentValue: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  weighting: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  fillingDate: {
    color: "var(--app-text-heading)",
    fontWeight: "500",
  },
  sourceLink: {
    color: "var(--app-text-heading)",
  },
});

interface TopFundHoldersProps {
  symbol?: string;
}

interface TopFundHoldersRow {
  key: string;
  guru: string;
  currentShares: string;
  currentSharesValue: number | null;
  percentOfShareOutstanding: string;
  percentOfShareOutstandingValue: number | null;
  currentValue: string;
  currentValueValue: number | null;
  percentOfTotalAssetsManaged: string;
  percentOfTotalAssetsManagedValue: number | null;
  filingDate: string;
  filingDateRaw: string | null;
  sourceUrl?: string;
}

/**
 * Formats a number with spaces as thousands separator (1 000 000).
 * If value is empty/null/invalid, returns "—"
 * @param value
 */
const formatSharesWithSpaces = (value?: string | null) => {
  if (
    value === undefined ||
    value === null ||
    value === "" ||
    isNaN(Number(value))
  ) {
    return "—";
  }
  // remove decimal part and grouping
  const numValue = parseInt(value.replace(/,/g, ""), 10);
  if (isNaN(numValue)) return "—";
  // Format with spaces as thousands separator
  return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

/**
 * Truncates a number to 2 decimal places without rounding.
 * Example: 0.771052550 -> 0.77
 */
const truncateToTwoDecimals = (value: number): string => {
  return (Math.trunc(value * 100) / 100).toFixed(2);
};

/**
 * Formats a percentage (string) to 00.00 (no % sign), truncating without rounding.
 * Example: "0.771052550" -> "0.77"
 */
const formatPercentageValue = (value?: string | null) => {
  if (
    value === undefined ||
    value === null ||
    value === "" ||
    isNaN(Number(value))
  ) {
    return "—";
  }
  const numValue = parseFloat(value);
  return truncateToTwoDecimals(numValue);
};

/**
 * For currency, just leave as 00.00, truncating without rounding.
 * Example: "0.771052550" -> "0.77"
 */
const formatCurrency = (value?: string | null) => {
  if (
    value === undefined ||
    value === null ||
    value === "" ||
    isNaN(Number(value))
  ) {
    return "—";
  }
  const numValue = parseFloat(value);
  return truncateToTwoDecimals(numValue);
};

const parseNumber = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const parsedValue = Number.parseFloat(value);

  if (Number.isNaN(parsedValue)) {
    return null;
  }

  return parsedValue;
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

export const TopFundHolders: React.FC<TopFundHoldersProps> = ({
  symbol = "AAPL",
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  const pageSize = 10;

  const { data, isLoading, error } = useBeneficialOwnership(
    { symbol },
    {
      enabled: Boolean(symbol),
      refetchOnWindowFocus: false,
    }
  );

  const tableDataSource: TopFundHoldersRow[] = useMemo(() => {
    if (!data?.data?.length) {
      return [];
    }

    return data.data.map((item, index) => ({
      key: `${item.cik}-${item.nameOfReportingPerson}-${item.filingDate}-${index}`,
      guru: item.nameOfReportingPerson,
      // Store raw value for "Current Shares" to be formatted in the render below (with spaces)
      currentShares: item.amountBeneficiallyOwned,
      currentSharesValue: parseNumber(item.amountBeneficiallyOwned),
      percentOfShareOutstanding: formatPercentageValue(item.percentOfClass),
      percentOfShareOutstandingValue: parseNumber(item.percentOfClass),
      currentValue: formatCurrency(item.currentValue),
      currentValueValue: parseNumber(item.currentValue),
      percentOfTotalAssetsManaged: formatPercentageValue(
        item.percentOfTotalAssetsManaged
      ),
      percentOfTotalAssetsManagedValue: parseNumber(
        item.percentOfTotalAssetsManaged
      ),
      filingDate: formatDate(item.filingDate),
      filingDateRaw: item.filingDate ?? null,
      sourceUrl: item.url,
    }));
  }, [data?.data]);

  const columns: ColumnType<TopFundHoldersRow>[] = [
    {
      title: t("pages.topHalal.info.topFundHolders.guru"),
      dataIndex: "guru",
      key: "guru",
      width: 220,
      render: (text: string) => (
        <span className={classes.guruName}>{text}</span>
      ),
    },
    {
      title: t("pages.topHalal.info.topFundHolders.currentShares"),
      dataIndex: "currentShares",
      key: "currentShares",
      width: 180,
      render: (text: string) => (
        <span className={classes.sharesNumber}>
          {formatSharesWithSpaces(text)}
        </span>
      ),
    },
    {
      title: t("pages.topHalal.info.topFundHolders.sharesOutstanding"),
      dataIndex: "percentOfShareOutstanding",
      key: "percentOfShareOutstanding",
      width: 200,
      render: (text: string) => (
        <span className={classes.percentage}>{text}</span>
      ),
    },
    {
      title: t("pages.topHalal.info.topFundHolders.currentValue"),
      dataIndex: "currentValue",
      key: "currentValue",
      width: 180,
      render: (text: string) => (
        <span className={classes.currentValue}>{text}</span>
      ),
    },
    {
      title: t("pages.topHalal.info.topFundHolders.filingDate"),
      dataIndex: "filingDate",
      key: "filingDate",
      width: 140,
      render: (text: string) => (
        <span className={classes.fillingDate}>{text}</span>
      ),
    },
    {
      title: t("pages.topHalal.info.topFundHolders.source"),
      dataIndex: "sourceUrl",
      key: "sourceUrl",
      width: 140,
      render: (text?: string) =>
        text ? (
          <a
            href={text}
            target="_blank"
            rel="noopener noreferrer"
            className={classes.sourceLink}
          >
            {t("pages.topHalal.info.topFundHolders.viewFiling")}
          </a>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>{t("pages.topHalal.info.topFundHolders.title")}</h3>
      </div>

      <Table
        columns={columns}
        dataSource={tableDataSource}
        pagination={{
          pageSize,
          showTotal: (total, range) =>
            t("pages.topHalal.info.topFundHolders.holdersTotal", {
              from: range[0],
              to: range[1],
              total,
            }),
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20, 50],
          showQuickJumper: true,
          defaultCurrent: 1,
        }}
        bordered
        scroll={{ x: 1300, ...(isMobile ? { y: 400 } : {}) }}
        size="middle"
        loading={isLoading}
        locale={{
          emptyText: error
            ? t("pages.topHalal.info.topFundHolders.errorLoading", {
                message: error.message,
              })
            : t("pages.topHalal.info.topFundHolders.noData"),
        }}
      />
    </div>
  );
};
