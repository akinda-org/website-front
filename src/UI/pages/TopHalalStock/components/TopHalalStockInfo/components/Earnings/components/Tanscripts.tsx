import React from "react";
import { Collapse, Segmented } from "antd";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    padding: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: "16px",
  },
  filterButtons: {
    marginBottom: "24px",
  },
  collapse: {
    "& .ant-collapse-item": {
      border: "none !important",
      borderBottom: "1px solid #E5E7EB !important",
      "&:last-child": {
        borderBottom: "none !important",
      },
    },
    "& .ant-collapse-header": {
      padding: "16px !important",
      backgroundColor: "white !important",
      border: "none !important",
    },
    "& .ant-collapse-content": {
      border: "none !important",
      backgroundColor: "transparent !important",
    },
    "& .ant-collapse-content-box": {
      padding: "16px !important",
      backgroundColor: "white !important",
    },
  },
  transcriptHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  transcriptInfo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flex: 1,
  },
  transcriptTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1F2937",
  },
  bulletPoint: {
    width: "4px",
    height: "4px",
    backgroundColor: "#6B7280",
    borderRadius: "50%",
  },
  transcriptDate: {
    fontSize: "14px",
    color: "#6B7280",
  },
  stockPrice: {
    fontSize: "14px",
    color: "#1F2937",
  },
  stockChange: {
    fontSize: "14px",
    color: "#10B981",
  },
  expandIcon: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "#F3F4F6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    color: "#6B7280",
  },
  sentimentContainer: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "24px",
    marginTop: "16px",
  },
  sentimentSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  sentimentLabel: {
    fontSize: "16px",
    fontWeight: "600",
  },
  positiveLabel: {
    color: "#10B981",
  },
  negativeLabel: {
    color: "#EF4444",
  },
  sentimentText: {
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "1.5",
  },
});

interface TranscriptData {
  key: string;
  title: string;
  date: string;
  price: string;
  change: string;
  isPositive: boolean;
  positiveText: string;
  negativeText: string;
}

const transcriptsData: TranscriptData[] = [
  {
    key: "1",
    title: "Q3 2025 Microsoft Corp Earnings Call Transcript",
    date: "Apr 30, 2025",
    price: "$359.26",
    change: "+0.31%",
    isPositive: true,
    positiveText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
    negativeText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
  },
  {
    key: "2",
    title: "Q3 2025 Microsoft Corp Earnings Call Transcript",
    date: "Apr 30, 2025",
    price: "$359.26",
    change: "+0.31%",
    isPositive: true,
    positiveText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
    negativeText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
  },
  {
    key: "3",
    title: "Q3 2025 Microsoft Corp Earnings Call Transcript",
    date: "Apr 30, 2025",
    price: "$359.26",
    change: "+0.31%",
    isPositive: true,
    positiveText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
    negativeText:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
  },
];

export const Transcripts = () => {
  const classes = useStyles();
  const [activeFilter, setActiveFilter] = React.useState("All");

  const renderHeader = (item: TranscriptData) => (
    <div className={classes.transcriptHeader}>
      <div className={classes.transcriptInfo}>
        <span className={classes.transcriptTitle}>{item.title}</span>
        <div className={classes.bulletPoint} />
        <span className={classes.transcriptDate}>{item.date}</span>
        <div className={classes.bulletPoint} />
        <span className={classes.stockPrice}>{item.price}</span>
        <span className={classes.stockChange}>({item.change})</span>
      </div>
    </div>
  );

  const renderContent = (item: TranscriptData) => (
    <div className={classes.sentimentContainer}>
      <div className={classes.sentimentSection}>
        <span className={`${classes.sentimentLabel} ${classes.positiveLabel}`}>
          Positive
        </span>
        <p className={classes.sentimentText}>{item.positiveText}</p>
      </div>
      <div className={classes.sentimentSection}>
        <span className={`${classes.sentimentLabel} ${classes.negativeLabel}`}>
          Negative
        </span>
        <p className={classes.sentimentText}>{item.negativeText}</p>
      </div>
    </div>
  );

  const collapseItems = transcriptsData.map((item) => ({
    key: item.key,
    label: renderHeader(item),
    children: renderContent(item),
  }));

  return (
    <div className={classes.container}>
      <h2 className={classes.title}>Amazon.com Inc (AMZN) Transcripts</h2>

      <div className={classes.filterButtons}>
        <Segmented
          options={[
            { label: "All", value: "All" },
            { label: "Earnings Call", value: "Earnings Call" },
          ]}
          value={activeFilter}
          onChange={setActiveFilter}
        />
      </div>

      <Collapse
        items={collapseItems}
        className={classes.collapse}
        expandIconPosition="end"
        expandIcon={({ isActive }) => (
          <div className={classes.expandIcon}>
            {isActive ? <MinusOutlined /> : <PlusOutlined />}
          </div>
        )}
      />
    </div>
  );
};
