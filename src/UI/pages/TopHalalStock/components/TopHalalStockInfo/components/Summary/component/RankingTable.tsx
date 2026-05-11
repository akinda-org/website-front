import { Card, Typography } from "antd";
import { createUseStyles } from "react-jss";
import { ProgressBar } from "./ProgressBar";

const { Title, Text } = Typography;

// Интерфейс для данных рейтинга
export interface RankingData {
  metric: string;
  score: number;
  maxScore: number;
  color: string;
}

// Интерфейс для пропсов таблицы
export interface RankingTableProps {
  title: string;
  data: RankingData[];
  width?: string | number;
  showHeader?: boolean;
}

// Стили для таблицы
const useStyles = createUseStyles({
  container: {
    background: "#fdfdfd",
    border: "1px solid #e9eaeb",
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
});

// Переиспользуемый компонент таблицы рейтинга
export const RankingTable = ({
  title,
  data,
  width = "100%",
  showHeader = true,
}: RankingTableProps) => {
  const classes = useStyles();

  return (
    <Card className={classes.container} bordered={false} style={{ width }}>
      {showHeader && (
        <div className={classes.header}>
          <Title level={3} className={classes.title}>
            {title}
          </Title>
        </div>
      )}

      <div className={classes.table}>
        <div className={classes.tableRow}>
          {/* Колонка с названиями метрик */}
          <div className={classes.tableColumn}>
            {data.map((item, index) => (
              <div
                key={item.metric}
                className={`${classes.tableCell} ${
                  index === data.length - 1 ? classes.tableCellLast : ""
                }`}
              >
                <Text className={classes.metricName}>{item.metric}</Text>
              </div>
            ))}
          </div>

          {/* Колонка с прогресс-барами */}
          <div className={classes.tableColumn}>
            {data.map((item, index) => (
              <div
                key={item.metric}
                className={`${classes.tableCell} ${
                  index === data.length - 1 ? classes.tableCellLast : ""
                }`}
              >
                <ProgressBar
                  value={item.score}
                  max={item.maxScore}
                  color={item.color}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};
