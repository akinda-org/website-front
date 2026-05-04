import { Typography, Avatar } from "antd";
import { createUseStyles } from "react-jss";

const { Text } = Typography;

// Интерфейс для элемента анализа
interface AnalysisItem {
  id: string;
  title: string;
  author: {
    name: string;
    avatar: string;
  };
  recommendation: "Buy" | "Strong Buy" | "Hold" | "Sell";
  category: string;
  date: string;
  comments: number;
}

// Стили для компонента
const useStyles = createUseStyles({
  container: {
    background: "var(--app-surface)",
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
    "&:last-child": {
      borderBottom: "none",
    },
  },
  avatar: {
    flexShrink: 0,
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
  badge: {
    padding: "2px 8px",
    borderRadius: "9999px",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    textAlign: "center",
    whiteSpace: "nowrap",
  },
  badgeBuy: {
    background: "#ecfdf3",
    border: "1px solid #abefc6",
    color: "#067647",
  },
  badgeStrongBuy: {
    background: "#eff8ff",
    border: "1px solid #b2ddff",
    color: "#175cd3",
  },
  badgeHold: {
    background: "#fffaeb",
    border: "1px solid #fedf89",
    color: "#b54708",
  },
  badgeSell: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
  },
  category: {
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

// Данные для анализа AMZN
const analysisData: AnalysisItem[] = [
  {
    id: "1",
    title: "eBay: Unmissable Offers This Week",
    author: {
      name: "Koray Okumus",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Buy",
    category: "Market Insights",
    date: "Sun, June 01",
    comments: 8,
  },
  {
    id: "2",
    title: "Walmart: Deals You Can't Ignore",
    author: {
      name: "Lana Steiner",
      avatar:
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Strong Buy",
    category: "Retail Trends",
    date: "Mon, June 02",
    comments: 15,
  },
  {
    id: "3",
    title: "Target: Special Discounts Just Launched",
    author: {
      name: "Olivia Rhye",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Hold",
    category: "Consumer News",
    date: "Tue, June 03",
    comments: 10,
  },
  {
    id: "4",
    title:
      "Amazon: The Whole Package, Long-Term Buy For This Tough Grader (Upgrade)",
    author: {
      name: "Demi Wilkinson",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Buy",
    category: "Tech Review",
    date: "Wed, June 04",
    comments: 5,
  },
  {
    id: "5",
    title: "Alibaba: Exclusive Shopping Events",
    author: {
      name: "Kate Morrison",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Buy",
    category: "Global Market",
    date: "Thu, June 05",
    comments: 20,
  },
  {
    id: "6",
    title: "Newegg: Hot Tech Deals This Month",
    author: {
      name: "Kari Rasmussen",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=40&h=40&fit=crop&crop=face",
    },
    recommendation: "Buy",
    category: "Gadget Guide",
    date: "Fri, June 06",
    comments: 12,
  },
];

// Компонент для бейджа рекомендации
const RecommendationBadge = ({
  recommendation,
}: {
  recommendation: AnalysisItem["recommendation"];
}) => {
  const classes = useStyles();

  const getBadgeClass = () => {
    switch (recommendation) {
      case "Buy":
        return classes.badgeBuy;
      case "Strong Buy":
        return classes.badgeStrongBuy;
      case "Hold":
        return classes.badgeHold;
      case "Sell":
        return classes.badgeSell;
      default:
        return classes.badgeBuy;
    }
  };

  return (
    <div className={`${classes.badge} ${getBadgeClass()}`}>
      {recommendation}
    </div>
  );
};

export const AmznAnalisys = () => {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>AMZN Analysis</h3>
        <div className={classes.divider} />
      </div>

      <div className={classes.table}>
        {analysisData.map((item) => (
          <div key={item.id} className={classes.tableItem}>
            <Avatar
              size={40}
              src={item.author.avatar}
              className={classes.avatar}
            />
            <div className={classes.content}>
              <h4 className={classes.itemTitle}>{item.title}</h4>
              <div className={classes.metaInfo}>
                <RecommendationBadge recommendation={item.recommendation} />
                <Text className={classes.category}>{item.category}</Text>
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
