import type { ColumnsType } from "antd/es/table";
import { Table } from "../../../../../../../components/CustomAntdComponents/Table";
import { useTranslation } from "react-i18next";

interface EarningsData {
  key: string;
  label: string;
  value: string;
}

export const UpcomingQuarterEarnings = () => {
  const { t } = useTranslation();
  const earningsData: EarningsData[] = [
    {
      key: "announce-date",
      label: t("pages.topHalal.info.earnings.labels.announceDate"),
      value: "Jan 16, 2025",
    },
    {
      key: "eps-normalized-estimate",
      label: t("pages.topHalal.info.earnings.labels.epsNormalizedEstimate"),
      value: "$1.59 (Beat by $0.23)",
    },
    {
      key: "eps-gaap-estimate",
      label: t("pages.topHalal.info.earnings.labels.epsGaapEstimate"),
      value: "$1.59 (Beat by $0.23)",
    },
    {
      key: "revenue-estimate",
      label: t("pages.topHalal.info.earnings.labels.revenueEstimate"),
      value: "$55.67B",
    },
    {
      key: "eps-revisions",
      label: t("pages.topHalal.info.earnings.labels.epsRevisions"),
      value: "↑ 20%",
    },
  ];

  const columns: ColumnsType<EarningsData> = [
    {
      title: t("pages.topHalal.info.earnings.label"),
      dataIndex: "label",
      key: "label",
      render: (text: string) => (
        <span style={{ color: "var(--app-text-heading)", fontWeight: "500" }}>
          {text}
        </span>
      ),
    },
    {
      title: t("pages.topHalal.info.earnings.value"),
      dataIndex: "value",
      key: "value",
      render: (text: string) => {
        if (text.includes("Beat by")) {
          const parts = text.split("(Beat by");
          const mainValue = parts[0];
          const beatRaw = (parts[1] ?? "").replace(")", "").trim();
          const beatText = t("pages.topHalal.info.earnings.labels.beatByBracket", {
            value: beatRaw,
          });

          return (
            <span style={{ color: "var(--app-text-heading)", fontWeight: "500" }}>
              {mainValue}
              <span style={{ color: "#8B5CF6" }}>{beatText}</span>
            </span>
          );
        }

        if (text.startsWith("↑")) {
          return (
            <span style={{ color: "#10B981", fontWeight: "500" }}>{text}</span>
          );
        }

        return (
          <span style={{ color: "var(--app-text-heading)", fontWeight: "500" }}>
            {text}
          </span>
        );
      },
    },
  ];

  return (
    <Table
      title={() => <div style={{ padding: 20 }}>{t("pages.topHalal.info.earnings.upcomingTitle")}</div>}
      columns={columns}
      dataSource={earningsData}
      pagination={false}
      showHeader={true}
      bordered
    />
  );
};
