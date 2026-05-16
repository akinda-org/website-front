import { Typography } from "antd";
import { useMemo } from "react";
import { createUseStyles } from "react-jss";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Color } from "../../../../../../../../assets/colors";
import { useKeyStats } from "../../../../../../../../api/services/financial-integration.hooks";
import type { ColumnType } from "antd/es/table";
import Table from "../../../../../../../components/CustomAntdComponents/Table";

const { Text } = Typography;

// Интерфейс для данных диапазона цен
interface RangeData {
  min: number;
  max: number;
  current: number;
}

// Стили для компонента диапазона
const useRangeStyles = createUseStyles({
  rangeContainer: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    width: "100%",
  },
  rangeValue: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#414651",
    whiteSpace: "nowrap",
  },
  rangeBar: {
    flex: 1,
    position: "relative",
    height: "8px",
    background: "#e9eaeb",
    borderRadius: "8px",
    overflow: "hidden",
  },
  rangeFill: {
    position: "absolute",
    left: 0,
    top: 0,
    height: "8px",
    background: "#7f56d9",
    borderRadius: "8px",
    transition: "width 0.3s ease",
  },
});

// Компонент для отображения диапазона цен
const RangeDisplay = ({ min, max, current }: RangeData) => {
  const classes = useRangeStyles();
  const range = max - min;
  const percentage = range > 0 ? ((current - min) / range) * 100 : 50;

  return (
    <div className={classes.rangeContainer}>
      <Text className={classes.rangeValue}>${min?.toFixed(2)}</Text>
      <div className={classes.rangeBar}>
        <div
          className={classes.rangeFill}
          style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
        />
      </div>
      <Text className={classes.rangeValue}>${max?.toFixed(2)}</Text>
    </div>
  );
};

// Стили для текстовых значений
const useTextStyles = createUseStyles({
  textValue: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
});

// Компонент для отображения текстовых значений
const TextValue = ({ value }: { value: string }) => {
  const classes = useTextStyles();
  return <Text className={classes.textValue}>{value}</Text>;
};

// Интерфейс для строки таблицы
interface KeyStatsRow {
  key: string;
  metric: string;
  value: React.ReactNode;
}

/* Fills summary grid cell; table body scrolls so row height matches SWOT */
const useCustomStyles = createUseStyles({
  outer: {
    height: "100%",
    minHeight: 0,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    boxSizing: "border-box",
  },
  tableTitle: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    padding: "20px 24px",
  },
  metricName: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
  },
  loading: {
    padding: "40px",
    textAlign: "center",
    color: "#6B7280",
  },
  tableArea: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    width: "100%",
  },
  keyStatsTable: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    "& .ant-table-wrapper": {
      flex: 1,
      minHeight: 0,
      display: "flex",
      flexDirection: "column",
    },
    "& .ant-spin-nested-loading": {
      flex: 1,
      minHeight: 0,
      display: "flex",
      flexDirection: "column",
    },
    "& .ant-spin-container": {
      flex: 1,
      minHeight: 0,
      display: "flex",
      flexDirection: "column",
    },
    "& .ant-table": {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
    },
    "& .ant-table-container": {
      flex: 1,
      minHeight: 0,
      overflow: "auto",
    },
  },
  empty: {
    padding: "40px",
    textAlign: "center",
    color: "#6B7280",
  },
});

// Функция для форматирования больших чисел
const formatNumber = (num: number): string => {
  if (num >= 1e12) {
    return `$${(num / 1e12)?.toFixed(2)} trillion`;
  }
  if (num >= 1e9) {
    return `$${(num / 1e9)?.toFixed(2)} billion`;
  }
  if (num >= 1e6) {
    return `$${(num / 1e6)?.toFixed(2)} million`;
  }
  if (num >= 1e3) {
    return `$${(num / 1e3)?.toFixed(2)} thousand`;
  }
  return `$${num?.toFixed(2)}`;
};

// Функция для форматирования объема
const formatVolume = (volume: number): string => {
  if (volume >= 1e9) {
    return `${(volume / 1e9)?.toFixed(2)} billion shs`;
  }
  if (volume >= 1e6) {
    return `${(volume / 1e6)?.toFixed(2)} million shs`;
  }
  if (volume >= 1e3) {
    return `${(volume / 1e3)?.toFixed(2)} thousand shs`;
  }
  return `${volume?.toFixed(2)} shs`;
};

interface KeyStatsTableProps {
  tabAccessToken?: string;
}

export const KeyStatsTable = ({ tabAccessToken }: KeyStatsTableProps) => {
  const { t } = useTranslation();
  const classes = useCustomStyles();
  const { symbol } = useParams();
  const naLabel = t("pages.topHalal.info.keyStats.na");

  const { data: keyStatsResponse, isLoading } = useKeyStats({
    symbol: symbol || "",
    tabAccessToken,
  });

  const keyStatsData = keyStatsResponse?.data;

  const tableData: KeyStatsRow[] = useMemo(() => {
    if (!keyStatsData) return [];

    return [
        {
          key: "today-range",
          metric: t("pages.topHalal.info.keyStats.labels.todayRange"),
          value: keyStatsData.todayRange ? (
            <RangeDisplay
              min={keyStatsData.todayRange.low}
              max={keyStatsData.todayRange.high}
              current={
                (keyStatsData.todayRange.low + keyStatsData.todayRange.high) / 2
              }
            />
          ) : (
            <TextValue value={naLabel} />
          ),
        },
        {
          key: "50-day-range",
          metric: t("pages.topHalal.info.keyStats.labels.fiftyDayRange"),
          value: keyStatsData.fiftyDaysRange ? (
            <RangeDisplay
              min={keyStatsData.fiftyDaysRange.low}
              max={keyStatsData.fiftyDaysRange.high}
              current={
                (keyStatsData.fiftyDaysRange.low +
                  keyStatsData.fiftyDaysRange.high) /
                2
              }
            />
          ) : (
            <TextValue value={naLabel} />
          ),
        },
        {
          key: "52-week-range",
          metric: t("pages.topHalal.info.keyStats.labels.fiftyTwoWeekRange"),
          value: keyStatsData.fiftyTwoWeekRange ? (
            <RangeDisplay
              min={keyStatsData.fiftyTwoWeekRange.low}
              max={keyStatsData.fiftyTwoWeekRange.high}
              current={
                (keyStatsData.fiftyTwoWeekRange.low +
                  keyStatsData.fiftyTwoWeekRange.high) /
                2
              }
            />
          ) : (
            <TextValue value={naLabel} />
          ),
        },
        {
          key: "volume",
          metric: t("pages.topHalal.info.keyStats.labels.volume"),
          value: <TextValue value={formatVolume(keyStatsData.volume || 0)} />,
        },
        {
          key: "average-volume",
          metric: t("pages.topHalal.info.keyStats.labels.averageVolume"),
          value: (
            <TextValue value={formatVolume(keyStatsData.averageVolume || 0)} />
          ),
        },
        {
          key: "market-cap",
          metric: t("pages.topHalal.info.keyStats.labels.marketCapitalization"),
          value: (
            <TextValue
              value={formatNumber(keyStatsData.marketCapitalization || 0)}
            />
          ),
        },
        {
          key: "pe-ratio",
          metric: t("pages.topHalal.info.keyStats.labels.peRatio"),
          value: (
            <TextValue value={keyStatsData.peRatio?.toFixed(2) || naLabel} />
          ),
        },
        {
          key: "dividend-yield",
          metric: t("pages.topHalal.info.keyStats.labels.dividendYield"),
          value: (
            <TextValue
              value={
                keyStatsData.dividendYield && keyStatsData.dividendYield > 0
                  ? `${(keyStatsData.dividendYield * 100)?.toFixed(2)}%`
                  : naLabel
              }
            />
          ),
        },
        {
          key: "price-target",
          metric: t("pages.topHalal.info.keyStats.labels.priceTarget"),
          value: (
            <TextValue
              value={
                keyStatsData.priceTarget
                  ? `$${keyStatsData.priceTarget?.toFixed(2)}`
                  : naLabel
              }
            />
          ),
        },
        {
          key: "consensus-rating",
          metric: t("pages.topHalal.info.keyStats.labels.consensusRating"),
          value: (
            <TextValue value={keyStatsData.consensusRating || naLabel} />
          ),
        },
      ];
  }, [keyStatsData, naLabel, t]);

  const titleShort = t("pages.topHalal.info.keyStats.titleShort");

  const columns: ColumnType<KeyStatsRow>[] = [
    {
      title: t("pages.topHalal.info.keyStats.metric"),
      dataIndex: "metric",
      key: "metric",
      render: (text: string) => (
        <Text className={classes.metricName}>{text}</Text>
      ),
    },
    {
      title: t("pages.topHalal.info.keyStats.value"),
      dataIndex: "value",
      key: "value",
    },
  ];

  if (isLoading) {
    return (
      <div className={classes.outer}>
        <div className={classes.tableTitle}>{titleShort}</div>
        <div className={classes.loading}>{t("pages.common.loading")}</div>
      </div>
    );
  }

  if (!keyStatsData) {
    return (
      <div className={classes.outer}>
        <div className={classes.tableTitle}>{titleShort}</div>
        <div className={classes.empty}>
          {t("pages.topHalal.info.keyStats.noData")}
        </div>
      </div>
    );
  }

  return (
    <div className={classes.outer}>
      <div className={classes.tableArea}>
        <Table
          className={classes.keyStatsTable}
          title={() => <div className={classes.tableTitle}>{titleShort}</div>}
          columns={columns}
          dataSource={tableData}
          pagination={false}
          showHeader={false}
          bordered={false}
        />
      </div>
    </div>
  );
};
