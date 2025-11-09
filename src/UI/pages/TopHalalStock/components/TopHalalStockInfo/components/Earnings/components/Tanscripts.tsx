import React, { useMemo, useState } from "react";
import { Collapse, Modal, Button, Spin } from "antd";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
import { useEarningsCallTranscripts } from "../../../../../../../../api/services/financial-integration.hooks";
import type { EarningsCallTranscriptItem } from "../../../../../../../../api/services/financial-integration.type";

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
    flexDirection: "column",
    gap: "4px",
  },
  transcriptTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1F2937",
  },
  transcriptDate: {
    fontSize: "14px",
    color: "#6B7280",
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
  snippet: {
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "1.6",
    marginBottom: "12px",
    display: "-webkit-box",
    WebkitLineClamp: 4,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    whiteSpace: "pre-wrap",
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  modalContent: {
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: "#6B7280",
  },
});

interface TranscriptView {
  key: string;
  title: string;
  date: string;
  content: string;
  rawItem: EarningsCallTranscriptItem;
}

export const Transcripts: React.FC = () => {
  const { symbol = "AAPL" } = useParams();
  const classes = useStyles();
  const [selectedTranscript, setSelectedTranscript] =
    useState<EarningsCallTranscriptItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, error } = useEarningsCallTranscripts(
    { symbol, limit: 20 },
    {
      refetchOnWindowFocus: false,
    }
  );

  const transcripts = useMemo<TranscriptView[]>(() => {
    return (data?.data ?? []).map(
      (item: EarningsCallTranscriptItem, index: number) => {
        const date = item.date
          ? new Date(item.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "2-digit",
            })
          : "—";

        const titleParts: string[] = [];
        if (item.period) {
          titleParts.push(item.period.toUpperCase());
        }
        if (item.year) {
          titleParts.push(item.year.toString());
        }

        const titleText = titleParts.length
          ? `${symbol} Earnings Call Transcript (${titleParts.join(" ")})`
          : `${symbol} Earnings Call Transcript`;

        return {
          key: `${item.symbol}-${item.date}-${index}`,
          title: titleText,
          date,
          content: item.content ?? "",
          rawItem: item,
        };
      }
    );
  }, [data?.data, symbol]);

  const handleViewMore = (item: EarningsCallTranscriptItem) => {
    setSelectedTranscript(item);
    setIsModalOpen(true);
  };

  const collapseItems = transcripts.map((item: TranscriptView) => ({
    key: item.key,
    label: (
      <div className={classes.transcriptHeader}>
        <span className={classes.transcriptTitle}>{item.title}</span>
        <span className={classes.transcriptDate}>{item.date}</span>
      </div>
    ),
    children: (
      <div className={classes.cardContent}>
        <p className={classes.snippet}>{item.content}</p>
        <Button type="link" onClick={() => handleViewMore(item.rawItem)}>
          View more
        </Button>
      </div>
    ),
  }));

  return (
    <div className={classes.container}>
      <h2 className={classes.title}>({symbol}) Transcripts</h2>

      {isLoading ? (
        <div className={classes.stateMessage}>
          <Spin />
        </div>
      ) : error ? (
        <div className={classes.stateMessage}>
          {`Failed to load transcripts: ${error.message}`}
        </div>
      ) : !collapseItems.length ? (
        <div className={classes.stateMessage}>No transcripts available.</div>
      ) : (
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
      )}

      <Modal
        centered
        title={`(${symbol}) Earnings Call Transcript`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={800}
        styles={{ body: { maxHeight: "80vh", overflowY: "auto" } }}
      >
        {selectedTranscript ? (
          <div className={classes.modalContent}>
            <p>
              <strong>Date:</strong>{" "}
              {selectedTranscript.date
                ? new Date(selectedTranscript.date).toLocaleDateString(
                    "en-US",
                    { year: "numeric", month: "long", day: "2-digit" }
                  )
                : "—"}
            </p>
            <p>
              <strong>Period:</strong>{" "}
              {selectedTranscript.period
                ? selectedTranscript.period.toUpperCase()
                : "—"}{" "}
              {selectedTranscript.year ?? ""}
            </p>
            <div>{selectedTranscript.content}</div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};
