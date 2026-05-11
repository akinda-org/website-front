import React, { useMemo, useState } from "react";
import { Collapse, Modal, Button, Spin } from "antd";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEarningsCallTranscripts } from "../../../../../../../../api/services/financial-integration.hooks";
import type { EarningsCallTranscriptItem } from "../../../../../../../../api/services/financial-integration.type";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    boxShadow: "var(--app-card-shadow)",
    padding: "24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "600",
    color: "var(--app-text-heading)",
    marginBottom: "16px",
  },
  collapse: {
    "& .ant-collapse-item": {
      border: "none !important",
      borderBottom: "1px solid var(--app-border) !important",
      "&:last-child": {
        borderBottom: "none !important",
      },
    },
    "& .ant-collapse-header": {
      padding: "16px !important",
      backgroundColor: "var(--app-surface) !important",
      border: "none !important",
    },
    "& .ant-collapse-content": {
      border: "none !important",
      backgroundColor: "transparent !important",
    },
    "& .ant-collapse-content-box": {
      padding: "16px !important",
      backgroundColor: "var(--app-surface) !important",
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
    color: "var(--app-text-heading)",
  },
  transcriptDate: {
    fontSize: "14px",
    color: "var(--app-text-muted)",
  },
  expandIcon: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "var(--app-surface-muted)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    color: "var(--app-text-muted)",
  },
  snippet: {
    fontSize: "14px",
    color: "var(--app-text-secondary)",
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
    color: "var(--app-text-secondary)",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
  },
  stateMessage: {
    padding: "24px",
    textAlign: "center",
    color: "var(--app-text-muted)",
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
  const { t } = useTranslation();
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
          ? t("pages.topHalal.info.earnings.transcripts.transcriptTitleWithPeriod", {
              symbol,
              period: titleParts[0] ?? "",
              year: titleParts[1] ?? "",
            })
          : t("pages.topHalal.info.earnings.transcripts.transcriptTitle", {
              symbol,
            });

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
          {t("pages.topHalal.info.earnings.transcripts.viewMore")}
        </Button>
      </div>
    ),
  }));

  return (
    <div className={classes.container}>
      <h2 className={classes.title}>
        {t("pages.topHalal.info.earnings.transcripts.title", { symbol })}
      </h2>

      {isLoading ? (
        <div className={classes.stateMessage}>
          <Spin />
        </div>
      ) : error ? (
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.earnings.transcripts.failedLoad", {
            message: error.message,
          })}
        </div>
      ) : !collapseItems.length ? (
        <div className={classes.stateMessage}>
          {t("pages.topHalal.info.earnings.transcripts.noData")}
        </div>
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
        title={t("pages.topHalal.info.earnings.transcripts.modalTitle", { symbol })}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={800}
        styles={{ body: { maxHeight: "80vh", overflowY: "auto" } }}
      >
        {selectedTranscript ? (
          <div className={classes.modalContent}>
            <p>
              <strong>{t("pages.topHalal.info.earnings.transcripts.date")}:</strong>{" "}
              {selectedTranscript.date
                ? new Date(selectedTranscript.date).toLocaleDateString(
                    "en-US",
                    { year: "numeric", month: "long", day: "2-digit" }
                  )
                : "—"}
            </p>
            <p>
              <strong>{t("pages.topHalal.info.earnings.transcripts.period")}:</strong>{" "}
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
