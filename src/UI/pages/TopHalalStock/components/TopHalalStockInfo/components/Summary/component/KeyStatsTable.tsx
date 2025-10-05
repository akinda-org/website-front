import { Typography } from "antd";
import { createUseStyles } from "react-jss";

const { Text } = Typography;

// Интерфейс для данных диапазона цен
interface RangeData {
  min: number;
  max: number;
  current: number;
}

// Интерфейс для финансовых метрик
interface FinancialMetric {
  metric: string;
  value: string | RangeData;
  type: "range" | "text";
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
  const percentage = ((current - min) / (max - min)) * 100;

  return (
    <div className={classes.rangeContainer}>
      <Text className={classes.rangeValue}>${min.toFixed(2)}</Text>
      <div className={classes.rangeBar}>
        <div
          className={classes.rangeFill}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <Text className={classes.rangeValue}>${max.toFixed(2)}</Text>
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

// Данные для таблицы ключевых статистик
const keyStatsData: FinancialMetric[] = [
  {
    metric: "Today's Range",
    value: { min: 188.82, max: 193.29, current: 191.5 },
    type: "range",
  },
  {
    metric: "50-Day Range",
    value: { min: 167.32, max: 208.36, current: 190.0 },
    type: "range",
  },
  {
    metric: "52-Week Range",
    value: { min: 151.61, max: 242.52, current: 200.0 },
    type: "range",
  },
  {
    metric: "Volume",
    value: "17.50 million shs",
    type: "text",
  },
  {
    metric: "Average Volume",
    value: "41.60 million shs",
    type: "text",
  },
  {
    metric: "Market Capitalization",
    value: "$2.06 trillion",
    type: "text",
  },
  {
    metric: "P/E Ratio",
    value: "34.99",
    type: "text",
  },
  {
    metric: "Dividend Yield",
    value: "N/A",
    type: "text",
  },
  {
    metric: "Price Target",
    value: "$244.09",
    type: "text",
  },
  {
    metric: "Consensus Rating",
    value: "Moderate Buy",
    type: "text",
  },
];

// Стили для кастомной таблицы
const useCustomStyles = createUseStyles({
  container: {
    background: "#fdfdfd",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "#ffffff",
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
    background: "#ffffff",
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
});

export const KeyStatsTable = () => {
  const classes = useCustomStyles();

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Key Stats</h3>
      </div>

      <div className={classes.table}>
        <div className={classes.tableRow}>
          {/* Колонка с названиями метрик */}
          <div className={classes.tableColumn}>
            {keyStatsData.map((item, index) => (
              <div
                key={item.metric}
                className={`${classes.tableCell} ${
                  index === keyStatsData.length - 1 ? classes.tableCellLast : ""
                }`}
              >
                <Text className={classes.metricName}>{item.metric}</Text>
              </div>
            ))}
          </div>

          {/* Колонка со значениями */}
          <div className={classes.tableColumn}>
            {keyStatsData.map((item, index) => (
              <div
                key={item.metric}
                className={`${classes.tableCell} ${
                  index === keyStatsData.length - 1 ? classes.tableCellLast : ""
                }`}
              >
                {item.type === "range" ? (
                  <RangeDisplay {...(item.value as RangeData)} />
                ) : (
                  <TextValue value={item.value as string} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
