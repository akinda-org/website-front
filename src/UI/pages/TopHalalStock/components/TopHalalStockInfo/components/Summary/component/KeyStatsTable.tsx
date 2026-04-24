import { Typography } from "antd";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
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

// Стили для кастомной таблицы
const useCustomStyles = createUseStyles({
  container: {
    background: "#fdfdfd",
    borderRadius: "12px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "var(--app-surface)",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  table: {
    background: "var(--app-surface)",
    borderTop: "1px solid #e9eaeb",
    borderRadius: "0 0 12px 12px",
  },
  tableRow: {
    display: "flex",
  },
  tableColumn: {
    flex: 1,
  },
  tableCell: {
    padding: "16px 24px",
    borderBottom: "1px solid #e9eaeb",
    display: "flex",
    alignItems: "center",
  },
  tableCellLast: {
    borderBottom: "none",
  },
  metricName: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
  },
  tableContainer: {
    background: "var(--app-surface)",
    borderTop: "1px solid #e9eaeb",
    borderRadius: "0 0 12px 12px",
  },
  loading: {
    padding: "40px",
    textAlign: "center",
    color: "#6B7280",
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

export const KeyStatsTable = ({
  tabAccessToken,
}: KeyStatsTableProps) => {
  const classes = useCustomStyles();
  const { symbol } = useParams();

  const { data: keyStatsResponse, isLoading } = useKeyStats(
    { symbol: symbol || "", tabAccessToken }
  );

  const keyStatsData = keyStatsResponse?.data;

  // Преобразуем данные в формат таблицы
  const tableData: KeyStatsRow[] = keyStatsData
    ? [
        {
          key: "today-range",
          metric: "Today's Range",
          value: keyStatsData.todayRange ? (
            <RangeDisplay
              min={keyStatsData.todayRange.low}
              max={keyStatsData.todayRange.high}
              current={
                (keyStatsData.todayRange.low + keyStatsData.todayRange.high) / 2
              }
            />
          ) : (
            <TextValue value="N/A" />
          ),
        },
        {
          key: "50-day-range",
          metric: "50-Day Range",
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
            <TextValue value="N/A" />
          ),
        },
        {
          key: "52-week-range",
          metric: "52-Week Range",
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
            <TextValue value="N/A" />
          ),
        },
        {
          key: "volume",
          metric: "Volume",
          value: <TextValue value={formatVolume(keyStatsData.volume || 0)} />,
        },
        {
          key: "average-volume",
          metric: "Average Volume",
          value: (
            <TextValue value={formatVolume(keyStatsData.averageVolume || 0)} />
          ),
        },
        {
          key: "market-cap",
          metric: "Market Capitalization",
          value: (
            <TextValue
              value={formatNumber(keyStatsData.marketCapitalization || 0)}
            />
          ),
        },
        {
          key: "pe-ratio",
          metric: "P/E Ratio",
          value: (
            <TextValue value={keyStatsData.peRatio?.toFixed(2) || "N/A"} />
          ),
        },
        {
          key: "dividend-yield",
          metric: "Dividend Yield",
          value: (
            <TextValue
              value={
                keyStatsData.dividendYield && keyStatsData.dividendYield > 0
                  ? `${(keyStatsData.dividendYield * 100)?.toFixed(2)}%`
                  : "N/A"
              }
            />
          ),
        },
        {
          key: "price-target",
          metric: "Price Target",
          value: (
            <TextValue
              value={
                keyStatsData.priceTarget
                  ? `$${keyStatsData.priceTarget?.toFixed(2)}`
                  : "N/A"
              }
            />
          ),
        },
        {
          key: "consensus-rating",
          metric: "Consensus Rating",
          value: <TextValue value={keyStatsData.consensusRating || "N/A"} />,
        },
      ]
    : [];

  const columns: ColumnType<KeyStatsRow>[] = [
    {
      title: "Metric",
      dataIndex: "metric",
      key: "metric",
      render: (text: string) => (
        <Text className={classes.metricName}>{text}</Text>
      ),
    },
    {
      title: "Value",
      dataIndex: "value",
      key: "value",
    },
  ];

  if (isLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>Key Stats</h3>
        </div>
        <div className={classes.loading}>Loading...</div>
      </div>
    );
  }

  if (!keyStatsData) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>Key Stats</h3>
        </div>
        <div className={classes.empty}>No data available</div>
      </div>
    );
  }

  return (
    <Table
      title={() => <div style={{ padding: "20px 24px" }}>Key stats</div>}
      columns={columns}
      dataSource={tableData}
      pagination={false}
      showHeader={false}
    />
  );
};
