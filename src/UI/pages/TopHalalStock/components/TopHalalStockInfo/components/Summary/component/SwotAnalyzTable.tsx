import { Typography, Segmented } from "antd";
import { createUseStyles } from "react-jss";
import { useMemo, useState } from "react";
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

const useStyles = createUseStyles({
  container: {
    backgroundColor: "#ffffff",
    border: `1px solid ${Color.border.secondary}`,
    borderRadius: "12px",
    width: "100%",
    maxWidth: "100%",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
  },
  cardHeader: {
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    "@media (min-width: 992px)": {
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
    padding: "24px 20px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    "@media (min-width: 992px)": {
      flex: "0 0 auto",
      width: "200px",
      padding: 0,
      borderBottom: "none",
      alignItems: "center",
      justifyContent: "center",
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
    padding: "16px 20px 20px",
    "@media (min-width: 992px)": {
      padding: 0,
      paddingLeft: "24px",
      marginLeft: 0,
      borderLeft: `1px solid ${Color.border.secondary}`,
    },
  },
  controls: {
    width: "100%",
    marginBottom: "16px",
  },
  selectContainer: {
    width: "100%",
  },
  segment: {
    width: "100%",
    backgroundColor: "#f4f4f6 !important",
    borderRadius: "9999px !important",
    padding: "4px !important",
    border: "none !important",
    "& .ant-segmented-item": {
      borderRadius: "9999px !important",
      fontWeight: 500,
      fontSize: "13px",
      lineHeight: "20px",
      color: "#535862",
      border: "none !important",
      transition: "color 0.15s, background 0.15s",
    },
    "& .ant-segmented-item-selected": {
      backgroundColor: "#ffffff !important",
      color: "#181d27 !important",
      boxShadow: "0 1px 2px rgba(16, 24, 40, 0.08)",
    },
    "& .ant-segmented-thumb": {
      borderRadius: "9999px !important",
    },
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
    marginTop: "6px",
  },
  bulletText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "22px",
    color: "#414651",
    flex: 1,
    minWidth: 0,
  },
  emptyLine: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    lineHeight: "22px",
    color: "#717680",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingTop: "16px",
    marginTop: "auto",
  },
  viewAllLink: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#6941C6",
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

type SwotCategory = "strengths" | "weaknesses" | "opportunities" | "threats";

interface SwotAnalyzTableProps {
  tabAccessToken?: string;
}

export const SwotAnalyzTable = ({
  tabAccessToken,
}: SwotAnalyzTableProps) => {
  const { user } = useAuth();
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol } = useParams();
  const [selectedCategory, setSelectedCategory] =
    useState<SwotCategory>("strengths");

  const { data: swotData, isLoading, error } = useSwotScore({
    symbol: symbol || "",
    tabAccessToken,
  });

  const showUpgradeDisplay = error ? is402Error(error) : false;

  const categoryOptions: OptionType[] = useMemo(
    () => [
      { label: "Strength", value: "strengths" },
      { label: "Weakness", value: "weaknesses" },
      { label: "Opportunity", value: "opportunities" },
      { label: "Threats", value: "threats" },
    ],
    [],
  );

  const handleCategoryChange = (value: string | undefined) => {
    if (value) setSelectedCategory(value as SwotCategory);
  };

  const chartData = useMemo(() => {
    if (!swotData?.data) {
      return [
        { name: "Strength", value: 0, color: COLORS.strengths },
        { name: "Weakness", value: 0, color: COLORS.weaknesses },
        { name: "Opportunity", value: 0, color: COLORS.opportunities },
        { name: "Threats", value: 0, color: COLORS.threats },
      ];
    }

    const data = swotData.data;
    return [
      { name: "Strength", value: data.strengths ?? 0, color: COLORS.strengths },
      {
        name: "Weakness",
        value: data.weaknesses ?? 0,
        color: COLORS.weaknesses,
      },
      {
        name: "Opportunity",
        value: data.opportunities ?? 0,
        color: COLORS.opportunities,
      },
      { name: "Threats", value: data.threats ?? 0, color: COLORS.threats },
    ];
  }, [swotData]);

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
          <h3 className={classes.title}>SWOT Analysis</h3>
        </div>
        <div className={classes.loading}>Loading...</div>
      </div>
    );
  }

  if (!swotData?.data) {
    return (
      <div className={classes.container}>
        <div className={classes.cardHeader}>
          <h3 className={classes.title}>SWOT Analysis</h3>
        </div>
        <div className={classes.empty}>No data available</div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <div className={classes.cardHeader}>
        <h3 className={classes.title}>SWOT Analysis</h3>
      </div>

      <div className={classes.cardBody}>
        <aside className={classes.chartSide}>
          <div className={classes.chartCluster}>
            <PieChartComponent
              data={chartData}
              legen={false}
              size="compact"
            />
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
                  placeholder="Select category"
                  options={categoryOptions}
                />
              </div>
            ) : (
              <Segmented
                block
                className={classes.segment}
                options={[
                  { label: "Strength", value: "strengths" },
                  { label: "Weakness", value: "weaknesses" },
                  { label: "Opportunity", value: "opportunities" },
                  { label: "Threats", value: "threats" },
                ]}
                value={selectedCategory}
                onChange={(value) =>
                  setSelectedCategory(value as SwotCategory)
                }
              />
            )}
          </div>

          {descriptions.length > 0 ? (
            <>
              <ul className={classes.bulletList}>
                {descriptions.slice(0, 4).map((item, index) => (
                  <li key={index} className={classes.bulletItem}>
                    <span
                      className={classes.bulletDot}
                      style={{ backgroundColor: COLORS[selectedCategory] }}
                    />
                    <span className={classes.bulletText}>{item}</span>
                  </li>
                ))}
              </ul>
              {descriptions.length > 4 && (
                <div className={classes.cardFooter}>
                  <Link to={swotFullUrl} className={classes.viewAllLink}>
                    View all
                  </Link>
                </div>
              )}
            </>
          ) : (
            <p className={classes.emptyLine}>
              No {selectedCategory} data available
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
