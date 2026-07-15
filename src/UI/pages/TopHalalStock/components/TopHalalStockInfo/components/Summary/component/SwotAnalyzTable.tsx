import { Typography } from "antd";
import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { useSwotScore } from "../../../../../../../../api/services/financial-integration.hooks";
import { is402Error } from "../../../../../../../../api/utils/error.utils";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";
import { LockDisplay } from "../../../../../../../components/LockDisplay/LockDisplay";
import { useAuth } from "../../../../../../../../api/auth/AuthProvider";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";
import { PathGenerators } from "../../../../../../../../router/paths";
import { Color } from "../../../../../../../../assets/colors";
import CustomSelect, {
  type OptionType,
} from "../../../../../../../components/CustomSelect/CustomSelect";

const { Text } = Typography;

const COLORS = {
  strengths: "#2563EB",
  weaknesses: "#F59E0B",
  opportunities: "#10B981",
  threats: "#EF4444",
};

type SwotCategory =
  | "strengths"
  | "weaknesses"
  | "opportunities"
  | "threats";

const SWOT_TAB_KEYS: SwotCategory[] = [
  "strengths",
  "weaknesses",
  "opportunities",
  "threats",
];

const useStyles = createUseStyles({
  container: {
    background: "var(--app-surface)",
    border: "1px solid var(--app-border)",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "100%",
    height: "100%",
    minHeight: 0,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
  },
  cardHeader: {
    background: "var(--app-surface)",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    flexShrink: 0,
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  cardBody: {
    background: "var(--app-surface)",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
    "@media (min-width: 1024px)": {
      flexDirection: "row",
      alignItems: "stretch",
      padding: "24px",
      gap: "24px",
    },
  },
  chartSide: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px 16px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    flexShrink: 0,
    "@media (min-width: 1024px)": {
      flex: "0 0 min(220px, 40%)",
      maxWidth: "240px",
      padding: 0,
      borderBottom: "none",
      alignSelf: "stretch",
    },
  },
  chartCluster: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "14px",
    width: "100%",
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    alignItems: "flex-start",
    width: "100%",
    maxWidth: "180px",
  },
  legendItem: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  legendDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  legendText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "18px",
    color: "#535862",
  },
  detailSide: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    padding: "16px 20px 20px",
    "@media (min-width: 1024px)": {
      padding: 0,
      paddingLeft: "24px",
      marginLeft: 0,
      borderLeft: `1px solid ${Color.border.secondary}`,
    },
  },
  controls: {
    width: "100%",
    marginBottom: "16px",
    flexShrink: 0,
  },
  selectContainer: {
    width: "100%",
  },
  pillTrack: {
    display: "flex",
    flexWrap: "nowrap",
    gap: "4px",
    width: "100%",
    maxWidth: "100%",
    overflowX: "auto",
    overflowY: "hidden",
    borderRadius: "9999px",
    backgroundColor: "#f4f4f6",
    padding: "4px",
    boxSizing: "border-box",
    scrollbarWidth: "thin",
  },
  pillBtn: {
    flex: "0 0 auto",
    whiteSpace: "nowrap",
    border: "none",
    cursor: "pointer",
    borderRadius: "9999px",
    fontFamily: "Inter, sans-serif",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: 1.2,
    padding: "10px 12px",
    color: "#535862",
    backgroundColor: "transparent",
    transition: "color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "36px",
    boxSizing: "border-box",
    "@media (min-width: 1280px)": {
      fontSize: "13px",
      padding: "10px 16px",
    },
  },
  pillBtnActive: {
    backgroundColor: "#ffffff",
    color: "#181d27",
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.08)",
  },
  detailBody: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  listScroll: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    paddingRight: "4px",
  },
  bulletList: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  bulletItem: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    paddingLeft: "2px",
  },
  bulletDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
    marginTop: "7px",
  },
  bulletText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "var(--app-text-heading)",
    flex: 1,
    minWidth: 0,
  },
  emptyLine: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    lineHeight: "1.625",
    color: "#717680",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingTop: "12px",
    marginTop: "auto",
    flexShrink: 0,
  },
  viewAllLink: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "var(--app-brand)",
    textDecoration: "none",
    padding: "4px 0",
    "&:hover": {
      textDecoration: "underline",
    },
  },
  loading: {
    padding: "40px 24px",
    textAlign: "center",
    color: "#6B7280",
    fontSize: "14px",
  },
  empty: {
    padding: "40px 24px",
    textAlign: "center",
    color: "#6B7280",
    fontSize: "14px",
  },
});

interface SwotAnalyzTableProps {
  tabAccessToken?: string;
}

function SwotPillTabs({
  classes,
  value,
  onChange,
  tabs,
  ariaLabel,
}: {
  classes: ReturnType<typeof useStyles>;
  value: SwotCategory;
  onChange: (v: SwotCategory) => void;
  tabs: { key: SwotCategory; label: string }[];
  ariaLabel: string;
}) {
  return (
    <div className={classes.pillTrack} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={value === tab.key}
          className={classNames(
            classes.pillBtn,
            value === tab.key && classes.pillBtnActive,
          )}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export const SwotAnalyzTable = ({ tabAccessToken }: SwotAnalyzTableProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol } = useParams();
  const [selectedCategory, setSelectedCategory] =
    useState<SwotCategory>("strengths");

  const {
    data: swotData,
    isLoading,
    error,
  } = useSwotScore({
    symbol: symbol || "",
    tabAccessToken,
  });

  const showUpgradeDisplay = error ? is402Error(error) : false;

  const swotTabs = useMemo(
    () =>
      SWOT_TAB_KEYS.map((key) => ({
        key,
        label: t(`pages.topHalal.info.swot.categories.${key}`),
      })),
    [t],
  );

  const categoryOptions: OptionType[] = useMemo(
    () =>
      swotTabs.map((tab) => ({
        label: tab.label,
        value: tab.key,
      })),
    [swotTabs],
  );

  const handleCategoryChange = (value: string | undefined) => {
    if (value) setSelectedCategory(value as SwotCategory);
  };

  const chartData = useMemo(() => {
    const labels = {
      strengths: t("pages.topHalal.info.swot.categories.strengths"),
      weaknesses: t("pages.topHalal.info.swot.categories.weaknesses"),
      opportunities: t("pages.topHalal.info.swot.categories.opportunities"),
      threats: t("pages.topHalal.info.swot.categories.threats"),
    };

    if (!swotData?.data) {
      return [
        { name: labels.strengths, value: 0, color: COLORS.strengths },
        { name: labels.weaknesses, value: 0, color: COLORS.weaknesses },
        { name: labels.opportunities, value: 0, color: COLORS.opportunities },
        { name: labels.threats, value: 0, color: COLORS.threats },
      ];
    }

    const data = swotData.data;
    return [
      {
        name: labels.strengths,
        value: data.strengths ?? 0,
        color: COLORS.strengths,
      },
      {
        name: labels.weaknesses,
        value: data.weaknesses ?? 0,
        color: COLORS.weaknesses,
      },
      {
        name: labels.opportunities,
        value: data.opportunities ?? 0,
        color: COLORS.opportunities,
      },
      { name: labels.threats, value: data.threats ?? 0, color: COLORS.threats },
    ];
  }, [swotData, t]);

  const getCategoryDescriptions = (category: SwotCategory): string[] => {
    if (!swotData?.data) return [];
    switch (category) {
      case "strengths":
        return swotData.data.strengthsDescriptions || [];
      case "weaknesses":
        return swotData.data.weaknessesDescriptions || [];
      case "opportunities":
        return swotData.data.opportunitiesDescriptions || [];
      case "threats":
        return swotData.data.threatsDescriptions || [];
      default:
        return [];
    }
  };

  const descriptions = getCategoryDescriptions(selectedCategory);
  const swotFullUrl = symbol
    ? `${PathGenerators.SYMBOL(symbol)}?tab=6`
    : "?tab=6";

  if (!user) return <LockDisplay height="100%" />;

  if (showUpgradeDisplay) {
    return <LockDisplay status={402} height="100%" />;
  }

  if (isLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.cardHeader}>
          <h3 className={classes.title}>
            {t("pages.topHalal.info.swot.title")}
          </h3>
        </div>
        <div className={classes.loading}>{t("pages.common.loading")}</div>
      </div>
    );
  }

  if (!swotData?.data) {
    return (
      <div className={classes.container}>
        <div className={classes.cardHeader}>
          <h3 className={classes.title}>
            {t("pages.topHalal.info.swot.title")}
          </h3>
        </div>
        <div className={classes.empty}>
          {t("pages.topHalal.info.keyStats.noData")}
        </div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <div className={classes.cardHeader}>
        <h3 className={classes.title}>{t("pages.topHalal.info.swot.title")}</h3>
      </div>

      <div className={classes.cardBody}>
        <aside className={classes.chartSide}>
          <div className={classes.chartCluster}>
            <PieChartComponent data={chartData} legen={false} size="compact" />
            <div className={classes.legend}>
              {chartData.map((item, index) => (
                <div key={index} className={classes.legendItem}>
                  <div
                    className={classes.legendDot}
                    style={{ backgroundColor: item.color }}
                  />
                  <Text className={classes.legendText}>{item.name}</Text>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className={classes.detailSide}>
          <div className={classes.controls}>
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
              <SwotPillTabs
                classes={classes}
                value={selectedCategory}
                onChange={setSelectedCategory}
                tabs={swotTabs}
                ariaLabel={t("pages.topHalal.info.swot.title")}
              />
            )}
          </div>

          <div className={classes.detailBody}>
            <div className={classes.listScroll}>
              {descriptions.length > 0 ? (
                <ul className={classes.bulletList}>
                  {descriptions.slice(0, 4).map((item, index) => (
                    <li key={index} className={classes.bulletItem}>
                      <span
                        className={classes.bulletDot}
                        style={{
                          backgroundColor: COLORS[selectedCategory],
                        }}
                      />
                      <span className={classes.bulletText}>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={classes.emptyLine}>
                  {t("pages.topHalal.info.swot.noCategoryData", {
                    category: swotTabs.find((tab) => tab.key === selectedCategory)
                      ?.label,
                  })}
                </p>
              )}
            </div>
            <div className={classes.cardFooter}>
              <Link to={swotFullUrl} className={classes.viewAllLink}>
                {t("pages.topHalal.info.swot.viewAll")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
