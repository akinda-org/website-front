import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import { useNewsList } from "../../../api/services/news.hooks";
import type { News } from "../../../api/services/news.type";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  section: {
    padding: "0 16px 24px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172b",
    lineHeight: "28px",
    letterSpacing: "-0.44px",
  },
  viewAll: {
    fontSize: 14,
    fontWeight: 500,
    color: Color.brand.solid,
    textDecoration: "none",
    "&:hover": {
      textDecoration: "underline",
    },
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  card: {
    background: "#fff",
    borderRadius: 14,
    padding: 12,
    border: "1px solid #f1f5f9",
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.1), 0px 1px 2px 0px rgba(0,0,0,0.1)",
    display: "flex",
    gap: 12,
    textDecoration: "none",
    color: "inherit",
    cursor: "pointer",
  },
  image: {
    width: 96,
    height: 96,
    flexShrink: 0,
    borderRadius: 10,
    objectFit: "cover",
    background: "#f1f5f9",
  },
  body: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  meta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  source: {
    fontSize: 10,
    fontWeight: 700,
    color: "#90a1b9",
    letterSpacing: "0.62px",
    textTransform: "uppercase",
  },
  tag: {
    fontSize: 10,
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: 9999,
    letterSpacing: "0.12px",
  },
  tagPositive: {
    background: "#DCFCE7",
    color: "#008236",
  },
  tagNegative: {
    background: "#FEE2E2",
    color: "#C10007",
  },
  tagNeutral: {
    background: "#F1F5F9",
    color: "#45556c",
  },
  headline: {
    fontSize: 14,
    fontWeight: 600,
    color: "#0f172b",
    lineHeight: "19.25px",
    letterSpacing: "-0.15px",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  time: {
    fontSize: 12,
    fontWeight: 400,
    color: "#90a1b9",
    lineHeight: "16px",
    marginTop: "auto",
  },
});

function getTagClass(status: News["news_status"]) {
  switch (status) {
    case "Positive":
      return "tagPositive";
    case "Negative":
      return "tagNegative";
    default:
      return "tagNeutral";
  }
}

function formatTimeAgo(createdAt: string): string {
  try {
    const date = new Date(createdAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  } catch {
    return "";
  }
}

export const MobileNewsSection = () => {
  const classes = useStyles();
  const { data, isPending } = useNewsList({ limit: 3, page: 1 });
  const news = data?.data ?? [];

  return (
    <section className={classes.section}>
      <div className={classes.header}>
        <h2 className={classes.title}>Market News</h2>
        <Link to={Paths.MARKET_NEWS} className={classes.viewAll}>
          View all
        </Link>
      </div>
      <div className={classes.list}>
        {isPending && <div style={{ padding: 16, color: Color.text.quaternary["500"] }}>Loading...</div>}
        {!isPending && news.length === 0 && (
          <div style={{ padding: 16, color: Color.text.quaternary["500"] }}>No news yet.</div>
        )}
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className={classes.card}
          >
            <img
              src={item.images?.[0] || ""}
              alt=""
              className={classes.image}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <div className={classes.body}>
              <div className={classes.meta}>
                <span className={classes.source}>{item.author?.toUpperCase() ?? "SOURCE"}</span>
                {item.news_status && (
                  <span className={`${classes.tag} ${classes[getTagClass(item.news_status) as keyof typeof classes]}`}>
                    {item.news_status}
                  </span>
                )}
              </div>
              <div className={classes.headline}>{item.title}</div>
              <div className={classes.time}>{formatTimeAgo(item.created_at)}</div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
