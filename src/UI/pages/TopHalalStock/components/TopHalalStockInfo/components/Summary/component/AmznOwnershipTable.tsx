import { Table } from "antd";
import { createUseStyles } from "react-jss";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import styles from "./AmznOwnershipTable.module.css";

// Интерфейс для данных владения акциями
interface OwnershipData {
  key: string;
  type: string;
  typeColor: string;
  commonStockHeld: string;
  percentageOfShares: string;
  marketValue: string;
  composition: number;
}

// Данные для владения акциями AMZN
const ownershipData: OwnershipData[] = [
  {
    key: "1",
    type: "Institutions",
    typeColor: "#4e5ba6",
    commonStockHeld: "6.38B",
    percentageOfShares: "64.36%",
    marketValue: "1.41T",
    composition: 64.36,
  },
  {
    key: "2",
    type: "Corporations (Public)",
    typeColor: "#6172f3",
    commonStockHeld: "10.00M",
    percentageOfShares: "0.9%",
    marketValue: "2.07B",
    composition: 0.9,
  },
  {
    key: "3",
    type: "Corporations (Private)",
    typeColor: "#2e90fa",
    commonStockHeld: "347,832",
    percentageOfShares: "0.0%",
    marketValue: "71.88M",
    composition: 0.0,
  },
  {
    key: "4",
    type: "Individuals / Insiders",
    typeColor: "#875bf7",
    commonStockHeld: "1.02B",
    percentageOfShares: "9.65%",
    marketValue: "211.68B",
    composition: 9.65,
  },
  {
    key: "5",
    type: "State Owned Shares",
    typeColor: "#17b26a",
    commonStockHeld: "10.01M",
    percentageOfShares: "0.09%",
    marketValue: "2.07B",
    composition: 0.09,
  },
  {
    key: "6",
    type: "Public and Other",
    typeColor: "#f79009",
    commonStockHeld: "2.74B",
    percentageOfShares: "25.80%",
    marketValue: "566.03B",
    composition: 25.8,
  },
];

// Стили для компонента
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
    borderBottom: "1px solid #e9eaeb",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  tableContainer: {
    background: "var(--app-surface)",
    borderRadius: "0 0 12px 12px",
  },
  typeBadge: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 6px",
    background: "var(--app-surface)",
    border: "1px solid #d5d7da",
    borderRadius: "6px",
  },
  typeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },
  typeText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    color: "#414651",
  },
  valueText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
  totalText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
  },
  pieChartContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "280px",
    width: "100%",
  },
  legendContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginLeft: "16px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  legendDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  legendText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "12px",
    fontWeight: 400,
    lineHeight: "18px",
    color: "#414651",
  },
});

// Компонент для отображения типа владения с цветным индикатором
const TypeCell = ({ type, color }: { type: string; color: string }) => {
  const classes = useStyles();

  return (
    <div className={classes.typeBadge}>
      <div className={classes.typeDot} style={{ backgroundColor: color }} />
      <span className={classes.typeText}>{type}</span>
    </div>
  );
};

// Компонент для отображения значения
const ValueCell = ({ value }: { value: string }) => {
  const classes = useStyles();

  return <span className={classes.valueText}>{value}</span>;
};

// Компонент для отображения круговой диаграммы
const CompositionChart = () => {
  const classes = useStyles();

  // Данные для диаграммы (исключаем нулевые значения)
  const chartData = ownershipData
    .filter((item) => item.composition > 0)
    .map((item) => ({
      name: item.type,
      value: item.composition,
      color: item.typeColor,
    }));

  return (
    <div className={classes.pieChartContainer}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={120}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [`${value}%`, "Percentage"]}
            labelStyle={{ color: "#181d27" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const AmznOwnershipTable = () => {
  const classes = useStyles();

  // Конфигурация колонок таблицы
  const columns = [
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      width: 200,
      render: (type: string, record: OwnershipData) => (
        <TypeCell type={type} color={record.typeColor} />
      ),
    },
    {
      title: "Common Stock Held",
      dataIndex: "commonStockHeld",
      key: "commonStockHeld",
      width: 183,
      render: (value: string) => <ValueCell value={value} />,
    },
    {
      title: "% of shares outstanding",
      dataIndex: "percentageOfShares",
      key: "percentageOfShares",
      width: 200,
      render: (value: string) => <ValueCell value={value} />,
    },
    {
      title: "Market value",
      dataIndex: "marketValue",
      key: "marketValue",
      width: 200,
      render: (value: string) => <ValueCell value={value} />,
    },
    {
      title: "Composition",
      key: "composition",
      width: 300,
      render: () => <CompositionChart />,
    },
  ];

  // Добавляем строку с итогами
  const dataWithTotal = [
    ...ownershipData,
    {
      key: "total",
      type: "Total:",
      typeColor: "#000000",
      commonStockHeld: "10.62B",
      percentageOfShares: "100%",
      marketValue: "2.19T",
      composition: 100,
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>AMZN Ownership</h3>
      </div>

      <div className={classes.tableContainer}>
        <Table
          columns={columns}
          dataSource={dataWithTotal}
          pagination={false}
          showHeader={true}
          className={styles.customTable}
          rowClassName={(record) =>
            record.key === "total" ? styles.totalRow : styles.dataRow
          }
        />
      </div>
    </div>
  );
};
