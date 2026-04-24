import type { TabsProps } from "antd";
import { useMemo, useState } from "react";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTrackTabAccess } from "../../../../../../../../api/services/tabs.hooks";
import { is402Error } from "../../../../../../../../api/utils/error.utils";
import { useSwotScore } from "../../../../../../../../api/services/financial-integration.hooks";
import { LockDisplay } from "../../../../../../../components/LockDisplay/LockDisplay";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";
import Tabs from "../../../../../../../components/CustomAntdComponents/Tabs";
import CustomSelect, {
  type OptionType,
} from "../../../../../../../components/CustomSelect/CustomSelect";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "var(--app-surface)",
    borderRadius: "12px",
    border: "1px solid var(--app-border)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    backgroundColor: "var(--app-surface)",
    padding: "20px 24px",
    borderBottom: "1px solid var(--app-border)",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  content: {
    padding: "20px 24px",
    display: "flex",
    gap: "16px",
    alignItems: "center",
  },
  chartSection: {
    display: "flex",
    gap: "16px",
    alignItems: "center",
    flex: 1,
  },
  pieChart: {
    flexShrink: 0,
  },
  legendContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "var(--app-text-heading)",
    fontWeight: 400,
    lineHeight: "20px",
  },
  legendDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  strengthColor: {
    backgroundColor: "#2563EB",
  },
  weaknessColor: {
    backgroundColor: "#F59E0B",
  },
  opportunityColor: {
    backgroundColor: "#10B981",
  },
  threatsColor: {
    backgroundColor: "#EF4444",
  },
  tabsContainer: {
    display: "flex",
    justifyContent: "start",
    padding: "16px 24px",
    borderTop: "1px solid var(--app-border)",
  },
  selectContainer: {
    padding: "16px 24px",
    borderTop: "1px solid var(--app-border)",
    "@media (max-width: 991px)": {
      padding: "12px 16px",
    },
  },
  contentList: {
    border: "1px solid var(--app-border)",
    borderTop: "none",
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "16px 24px",
    borderBottom: "1px solid var(--app-border)",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "var(--app-text-heading)",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  bulletPoint: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  strengthBullet: {
    backgroundColor: "#2563EB",
  },
  weaknessBullet: {
    backgroundColor: "#F59E0B",
  },
  opportunityBullet: {
    backgroundColor: "#10B981",
  },
  threatsBullet: {
    backgroundColor: "#EF4444",
  },
  loading: {
    padding: "40px",
    textAlign: "center",
    color: "var(--app-text-heading)",
  },
  empty: {
    padding: "40px",
    textAlign: "center",
    color: "var(--app-text-heading)",
  },
});

type SwotCategory = "Strength" | "Weakness" | "Opportunity" | "Threats";

export const SwotAnalysis = () => {
  const classes = useStyles();
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const [selectedCategory, setSelectedCategory] =
    useState<SwotCategory>("Strength");
  const tabType = "swot_analyses";
  const {
    data: tabData,
    isLoading: isTabLoading,
    error: tabError,
  } = useTrackTabAccess(tabType, symbol);

  const token =
    (tabData?.data as Record<string, unknown>)?.token ?? tabData?.data;
  const tabAccessToken = typeof token === "string" ? token : undefined;
  const showLockDisplay = tabError ? is402Error(tabError) : false;

  const { data: swotData, isLoading } = useSwotScore({
    symbol: symbol || "",
    tabAccessToken,
  });

  const categoryOptions: OptionType[] = useMemo(
    () => [
      { label: "Strength", value: "Strength" },
      { label: t("pages.topHalal.info.swot.categories.strengths"), value: "Strength" },
      { label: t("pages.topHalal.info.swot.categories.weaknesses"), value: "Weakness" },
      {
        label: t("pages.topHalal.info.swot.categories.opportunities"),
        value: "Opportunity",
      },
      { label: t("pages.topHalal.info.swot.categories.threats"), value: "Threats" },
    ],
    [t],
  );

  const handleCategoryChange = (value: string | undefined) => {
    if (value) {
      setSelectedCategory(value as SwotCategory);
    }
  };

  const chartData = useMemo(() => {
    if (!swotData?.data) {
      return [
        {
          name: t("pages.topHalal.info.swot.categories.strengths"),
          value: 0,
          color: "#2563EB",
        },
        {
          name: t("pages.topHalal.info.swot.categories.weaknesses"),
          value: 0,
          color: "#F59E0B",
        },
        {
          name: t("pages.topHalal.info.swot.categories.opportunities"),
          value: 0,
          color: "#10B981",
        },
        {
          name: t("pages.topHalal.info.swot.categories.threats"),
          value: 0,
          color: "#EF4444",
        },
      ];
    }

    const data = swotData.data;
    return [
      {
        name: t("pages.topHalal.info.swot.categories.strengths"),
        value: data.strengths ?? 0,
        color: "#2563EB",
      },
      {
        name: t("pages.topHalal.info.swot.categories.weaknesses"),
        value: data.weaknesses ?? 0,
        color: "#F59E0B",
      },
      {
        name: t("pages.topHalal.info.swot.categories.opportunities"),
        value: data.opportunities ?? 0,
        color: "#10B981",
      },
      {
        name: t("pages.topHalal.info.swot.categories.threats"),
        value: data.threats ?? 0,
        color: "#EF4444",
      },
    ];
  }, [swotData, t]);

  const getCategoryDescriptions = (category: SwotCategory): string[] => {
    if (!swotData?.data) return [];

    switch (category) {
      case "Strength":
        return swotData.data.strengthsDescriptions || [];
      case "Weakness":
        return swotData.data.weaknessesDescriptions || [];
      case "Opportunity":
        return swotData.data.opportunitiesDescriptions || [];
      case "Threats":
        return swotData.data.threatsDescriptions || [];
      default:
        return [];
    }
  };

  const getBulletClass = (category: SwotCategory) => {
    switch (category) {
      case "Strength":
        return `${classes.bulletPoint} ${classes.strengthBullet}`;
      case "Weakness":
        return `${classes.bulletPoint} ${classes.weaknessBullet}`;
      case "Opportunity":
        return `${classes.bulletPoint} ${classes.opportunityBullet}`;
      case "Threats":
        return `${classes.bulletPoint} ${classes.threatsBullet}`;
    }
  };

  const tabItems: TabsProps["items"] = [
    {
      key: "Strength",
      label: t("pages.topHalal.info.swot.categories.strengths"),
    },
    {
      key: "Weakness",
      label: t("pages.topHalal.info.swot.categories.weaknesses"),
    },
    {
      key: "Opportunity",
      label: t("pages.topHalal.info.swot.categories.opportunities"),
    },
    {
      key: "Threats",
      label: t("pages.topHalal.info.swot.categories.threats"),
    },
  ];

  const handleTabChange = (activeKey: string) => {
    setSelectedCategory(activeKey as SwotCategory);
  };

  const descriptions = getCategoryDescriptions(selectedCategory);

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isTabLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>{t("pages.topHalal.info.swot.title")}</h3>
        </div>
        <div className={classes.loading}>{t("pages.common.loading")}</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>{t("pages.topHalal.info.swot.title")}</h3>
        </div>
        <div className={classes.loading}>{t("pages.common.loading")}</div>
      </div>
    );
  }

  if (!swotData?.data) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>{t("pages.topHalal.info.swot.title")}</h3>
        </div>
        <div className={classes.empty}>{t("pages.topHalal.info.keyStats.noData")}</div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>{t("pages.topHalal.info.swot.title")}</h3>
      </div>

      <div className={classes.content}>
        <div className={classes.chartSection}>
          <div className={classes.pieChart}>
            <PieChartComponent data={chartData} />
          </div>
        </div>
      </div>

      {isMobile ? (
        <div className={classes.selectContainer}>
          <CustomSelect
            value={selectedCategory}
            onChange={handleCategoryChange}
            placeholder={t("pages.topHalal.info.swot.selectCategory")}
            options={categoryOptions}
          />
        </div>
      ) : (
        <div className={classes.tabsContainer}>
          <Tabs
            items={tabItems}
            activeKey={selectedCategory}
            onChange={handleTabChange}
          />
        </div>
      )}

      <div className={classes.contentList}>
        {descriptions.length > 0 ? (
          descriptions.map((item, index) => (
            <div key={index} className={classes.listItem}>
              <div className={getBulletClass(selectedCategory)} />
              <span>{item}</span>
            </div>
          ))
        ) : (
          <div className={classes.listItem}>
            <span>
              {t("pages.topHalal.info.swot.noCategoryData", {
                category:
                  selectedCategory === "Strength"
                    ? t("pages.topHalal.info.swot.categories.strengths")
                    : selectedCategory === "Weakness"
                      ? t("pages.topHalal.info.swot.categories.weaknesses")
                      : selectedCategory === "Opportunity"
                        ? t("pages.topHalal.info.swot.categories.opportunities")
                        : t("pages.topHalal.info.swot.categories.threats"),
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
