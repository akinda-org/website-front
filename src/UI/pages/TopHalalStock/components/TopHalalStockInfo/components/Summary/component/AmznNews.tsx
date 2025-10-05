import { Typography } from "antd";
import { createUseStyles } from "react-jss";

const { Text } = Typography;

// Интерфейс для элемента новостей
interface NewsItem {
  id: string;
  title: string;
  source: string;
  date: string;
  comments: number;
}

// Стили для компонента
const useStyles = createUseStyles({
  container: {
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  divider: {
    height: "1px",
    background: "#e9eaeb",
    width: "100%",
  },
  table: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  tableItem: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    padding: "16px 0",
    borderBottom: "1px solid #e9eaeb",
    minHeight: "86px",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  logomark: {
    flexShrink: 0,
    position: "relative",
  },
  logomarkContainer: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    border: "0.25px solid rgba(10, 13, 18, 0.12)",
    background:
      "linear-gradient(rgba(255, 255, 255, 0.1) 0%, rgba(10, 13, 18, 0.1) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      boxShadow: "0px -0.625px 0.625px 0px inset rgba(10,13,18,0.1)",
    },
  },
  logomarkIcon: {
    width: "27.5px",
    height: "17.5px",
    background: "#181d27",
    borderRadius: "2px",
    position: "relative",
    "&::before": {
      content: '""',
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "20px",
      height: "12px",
      background: "#ffffff",
      borderRadius: "1px",
    },
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: 500,
    lineHeight: "24px",
    color: "#181d27",
    margin: 0,
    wordWrap: "break-word",
  },
  metaInfo: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  source: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
  separator: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 900,
    lineHeight: "20px",
    color: "#535862",
  },
  date: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
  comments: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "20px",
  },
  viewAllButton: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#6941c6",
    cursor: "pointer",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

// Данные для новостей AMZN
const newsData: NewsItem[] = [
  {
    id: "1",
    title: "eBay: Unmissable Offers This Week",
    source: "Akinda News",
    date: "Sun, June 01",
    comments: 8,
  },
  {
    id: "2",
    title: "Walmart: Deals You Can't Ignore",
    source: "Akinda News",
    date: "Mon, June 02",
    comments: 15,
  },
  {
    id: "3",
    title: "Target: Special Discounts Just Launched",
    source: "Akinda News",
    date: "Tue, June 03",
    comments: 10,
  },
  {
    id: "4",
    title: "Automating The Warehouse: Insights From Amazon's Robotics Efforts",
    source: "Akinda News",
    date: "Wed, June 04",
    comments: 5,
  },
  {
    id: "5",
    title: "Alibaba: Exclusive Shopping Events",
    source: "Akinda News",
    date: "Thu, June 05",
    comments: 20,
  },
  {
    id: "6",
    title: "Newegg: Hot Tech Deals This Month",
    source: "Akinda News",
    date: "Fri, June 06",
    comments: 12,
  },
];

// Компонент для логотипа
const Logomark = () => {
  const classes = useStyles();

  return (
    <div className={classes.logomark}>
      <div className={classes.logomarkContainer}>
        <div className={classes.logomarkIcon} />
      </div>
    </div>
  );
};

export const AmznNews = () => {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>AMZN News</h3>
        <div className={classes.divider} />
      </div>

      <div className={classes.table}>
        {newsData.map((item) => (
          <div key={item.id} className={classes.tableItem}>
            <Logomark />
            <div className={classes.content}>
              <h4 className={classes.itemTitle}>{item.title}</h4>
              <div className={classes.metaInfo}>
                <Text className={classes.source}>{item.source}</Text>
                <Text className={classes.separator}>·</Text>
                <Text className={classes.date}>{item.date}</Text>
                <Text className={classes.separator}>·</Text>
                <Text className={classes.comments}>
                  {item.comments} Comments
                </Text>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={classes.footer}>
        <div className={classes.viewAllButton}>View all</div>
      </div>
    </div>
  );
};
