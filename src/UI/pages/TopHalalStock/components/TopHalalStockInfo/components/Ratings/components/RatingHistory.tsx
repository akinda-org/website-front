import type { ColumnsType } from "antd/es/table";
import { createUseStyles } from "react-jss";
import { DownOutlined, StarFilled } from "@ant-design/icons";
import { Color } from "../../../../../../../../assets/colors";
import Table from "../../../../../../../components/CustomAntdComponents/Table";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    padding: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0",
  },
  filtersContainer: {
    display: "flex",
    gap: "12px",
  },
  filterButton: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: `1px solid ${Color.border.secondary}`,
    backgroundColor: "white",
    color: "#6B7280",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    "&:hover": {
      borderColor: Color.border.primary,
    },
  },
  analystName: {
    color: "#181d27",
    fontWeight: "500",
    marginBottom: "4px",
  },
  starRating: {
    display: "flex",
    alignItems: "center",
    gap: "2px",
  },
  star: {
    color: "#FCD34D",
    fontSize: "14px",
  },
  firmName: {
    color: "#6B7280",
    fontWeight: "500",
  },
  ratingTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
  },
  strongBuy: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
  },
  buy: {
    backgroundColor: "#F0FDF4",
    color: "#10B981",
  },
  hold: {
    backgroundColor: "#FFFBEB",
    color: "#D97706",
  },
  sell: {
    backgroundColor: "#FFF7ED",
    color: "#EA580C",
  },
  strongSell: {
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
  },
  ratingDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },
  action: {
    color: "#6B7280",
    fontWeight: "500",
  },
  priceTarget: {
    color: "#181d27",
    fontWeight: "500",
  },
  upside: {
    color: "#10B981",
    fontWeight: "500",
  },
  date: {
    color: "#6B7280",
    fontWeight: "500",
  },
});

// Mock data for rating history
const ratingHistoryData = [
  {
    key: "1",
    analyst: "Ammar Foley",
    starRating: 4.5,
    firm: "B of A Securities",
    rating: "Strong Buy",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 16, 2025",
  },
  {
    key: "2",
    analyst: "Pippa Wilkinson",
    starRating: 5,
    firm: "Tigress Financial",
    rating: "Strong Buy",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 16, 2025",
  },
  {
    key: "3",
    analyst: "Olly Schroeder",
    starRating: 4,
    firm: "Oppenheimer",
    rating: "Hold",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 15, 2025",
  },
  {
    key: "4",
    analyst: "Mathilde Lewis",
    starRating: 4,
    firm: "Truist Securities",
    rating: "Buy",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "5",
    analyst: "Ammar Foley",
    starRating: 4.5,
    firm: "Baird",
    rating: "Sell",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "6",
    analyst: "Julius Vaughan",
    starRating: 3.5,
    firm: "B of A Securities",
    rating: "Hold",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "7",
    analyst: "Zaid Schwartz",
    starRating: 4.5,
    firm: "Tigress Financial",
    rating: "Strong Sell",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "8",
    analyst: "Mathilde Lewis",
    starRating: 4,
    firm: "Oppenheimer",
    rating: "Sell",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "9",
    analyst: "Julius Vaughan",
    starRating: 3.5,
    firm: "Truist Securities",
    rating: "Strong Buy",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
  {
    key: "10",
    analyst: "Pippa Wilkinson",
    starRating: 4,
    firm: "Baird",
    rating: "Hold",
    action: "Maintains",
    priceTarget: "$230 -> $248",
    upside: "+19.26%",
    date: "Jan 14, 2025",
  },
];

export const RatingHistory = () => {
  const classes = useStyles();

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<StarFilled key={i} className={classes.star} />);
    }

    if (hasHalfStar) {
      stars.push(<StarFilled key="half" className={classes.star} />);
    }

    return <div className={classes.starRating}>{stars}</div>;
  };

  const getRatingStyle = (rating: string) => {
    switch (rating) {
      case "Strong Buy":
        return `${classes.ratingTag} ${classes.strongBuy}`;
      case "Buy":
        return `${classes.ratingTag} ${classes.buy}`;
      case "Hold":
        return `${classes.ratingTag} ${classes.hold}`;
      case "Sell":
        return `${classes.ratingTag} ${classes.sell}`;
      case "Strong Sell":
        return `${classes.ratingTag} ${classes.strongSell}`;
      default:
        return classes.ratingTag;
    }
  };

  const getRatingDotColor = (rating: string) => {
    switch (rating) {
      case "Strong Buy":
        return "#2563EB";
      case "Buy":
        return "#10B981";
      case "Hold":
        return "#D97706";
      case "Sell":
        return "#EA580C";
      case "Strong Sell":
        return "#DC2626";
      default:
        return "#6B7280";
    }
  };

  const columns: ColumnsType<(typeof ratingHistoryData)[0]> = [
    {
      title: "Analyst",
      dataIndex: "analyst",
      key: "analyst",
      width: 180,
      sorter: (a, b) => a.analyst.localeCompare(b.analyst),
      render: (text: string, record) => (
        <div>
          <div className={classes.analystName}>{text}</div>
          {renderStars(record.starRating)}
        </div>
      ),
    },
    {
      title: "Firm",
      dataIndex: "firm",
      key: "firm",
      width: 140,
      sorter: (a, b) => a.firm.localeCompare(b.firm),
      render: (text: string) => (
        <span className={classes.firmName}>{text}</span>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      width: 120,
      sorter: (a, b) => a.rating.localeCompare(b.rating),
      render: (text: string) => (
        <span className={getRatingStyle(text)}>
          <div
            className={classes.ratingDot}
            style={{ backgroundColor: getRatingDotColor(text) }}
          />
          {text}
        </span>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      width: 100,
      sorter: (a, b) => a.action.localeCompare(b.action),
      render: (text: string) => <span className={classes.action}>{text}</span>,
    },
    {
      title: "Price target",
      dataIndex: "priceTarget",
      key: "priceTarget",
      width: 140,
      render: (text: string) => (
        <span className={classes.priceTarget}>{text}</span>
      ),
    },
    {
      title: "Upside",
      dataIndex: "upside",
      key: "upside",
      width: 100,
      sorter: (a, b) => {
        const aVal = parseFloat(a.upside.replace(/[+%]/g, ""));
        const bVal = parseFloat(b.upside.replace(/[+%]/g, ""));
        return aVal - bVal;
      },
      render: (text: string) => <span className={classes.upside}>{text}</span>,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      width: 120,
      sorter: (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      render: (text: string) => <span className={classes.date}>{text}</span>,
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Rating History</h3>

        <div className={classes.filtersContainer}>
          <button className={classes.filterButton}>
            Columns <DownOutlined />
          </button>
          <button className={classes.filterButton}>
            Analyst Performance <DownOutlined />
          </button>
          <button className={classes.filterButton}>
            Rating <DownOutlined />
          </button>
          <button className={classes.filterButton}>
            Upside <DownOutlined />
          </button>
          <button className={classes.filterButton}>
            Action <DownOutlined />
          </button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={ratingHistoryData}
        pagination={{
          current: 1,
          total: 40,
          pageSize: 10,
          showTotal: (total, range) =>
            `Page ${Math.ceil(range[0] / 10)} of ${Math.ceil(total / 10)}`,
          showSizeChanger: false,
          showQuickJumper: false,
        }}
        bordered
        scroll={{ x: 1000 }}
        size="middle"
      />
    </div>
  );
};
