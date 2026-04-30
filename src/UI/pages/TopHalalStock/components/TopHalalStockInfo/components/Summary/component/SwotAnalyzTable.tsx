import { Typography, Segmented } from "antd";
import { createUseStyles } from "react-jss";
import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useSwotScore } from "../../../../../../../../api/services/financial-integration.hooks";
import { is402Error } from "../../../../../../../../api/utils/error.utils";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";
import { LockDisplay } from "../../../../../../../components/LockDisplay/LockDisplay";
import { useAuth } from "../../../../../../../../api/auth/AuthProvider";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";
import CustomSelect, {
  type OptionType,
} from "../../../../../../../components/CustomSelect/CustomSelect";

const { Text } = Typography;

// Цвета для категорий SWOT (соответствуют SwotAnalysis.tsx)
const COLORS = {
  strengths: "#2563EB",
  weaknesses: "#F59E0B",
  opportunities: "#10B981",
  threats: "#EF4444",
};

// Стили для SWOT таблицы
const useStyles = createUseStyles({
  container: {
    background: "var(--app-surface)",
    border: "1px solid var(--app-border)",
    borderRadius: "12px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "var(--app-surface)",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "var(--app-text-heading)",
    margin: 0,
  },
  chartSection: {
    background: "var(--app-surface)",
    padding: "24px",
    display: "flex",
    gap: "16px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  pieChart: {
    flexShrink: 0,
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    flexWrap: "wrap",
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
  },
  legendText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "var(--app-text-secondary)",
  },
  loading: {
    padding: "40px",
    textAlign: "center",
    color: "var(--app-text-muted)",
  },
  empty: {
    padding: "40px",
    textAlign: "center",
    color: "var(--app-text-muted)",
  },
  segmentSection: {
    background: "var(--app-surface)",
    padding: "16px 24px",
  },
  segment: {
    background: "var(--app-surface-muted)",
    border: "1px solid var(--app-border)",
    borderRadius: "8px",
    padding: "2px",
    flexWrap: "wrap",
    color: "var(--app-text-heading)",
    "& .ant-segmented-item": {
      borderRadius: "6px",
      color: "var(--app-text-secondary)",
      "&.ant-segmented-item-selected": {
        background: "var(--app-surface)",
        border: "1px solid var(--app-border)",
        color: "var(--app-text-heading)",
      },
    },
  },
  selectContainer: {
    width: "100%",
  },
  tableSection: {
    background: "var(--app-surface)",
    borderTop: "1px solid var(--app-border)",
    borderRadius: "0 0 12px 12px",
  },
  tableItem: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    padding: "16px 24px",
    borderBottom: "1px solid var(--app-border)",
    "&:last-child": {
      borderBottom: "none",
    },
  },
  itemDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  itemText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "var(--app-text-heading)",
  },
  viewAllButton: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 600,
    lineHeight: "20px",
    color: "var(--app-brand)",
    background: "none",
    border: "none",
    padding: "16px 24px",
    cursor: "pointer",
    textAlign: "left",
    width: "100%",
    "&:hover": {
      textDecoration: "underline",
    },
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
    []
  );

  const handleCategoryChange = (value: string | undefined) => {
    if (value) {
      setSelectedCategory(value as SwotCategory);
    }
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
      {
        name: "Strength",
        value: data.strengths ?? 0,
        color: COLORS.strengths,
      },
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
      {
        name: "Threats",
        value: data.threats ?? 0,
        color: COLORS.threats,
      },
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

  if (!user) return <LockDisplay height="100%" />;

  if (showUpgradeDisplay) {
    return <LockDisplay status={402} height="100%" />;
  }

  if (isLoading) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>SWOT Analysis</h3>
        </div>
        <div className={classes.loading}>Loading...</div>
      </div>
    );
  }

  if (!swotData?.data) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>SWOT Analysis</h3>
        </div>
        <div className={classes.empty}>No data available</div>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>SWOT Analysis</h3>
      </div>

      <div className={classes.chartSection}>
        <div className={classes.pieChart}>
          <PieChartComponent data={chartData} legen={false} />
        </div>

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

      <div className={classes.segmentSection}>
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
            className={classes.segment}
            options={[
              { label: "Strength", value: "strengths" },
              { label: "Weakness", value: "weaknesses" },
              { label: "Opportunity", value: "opportunities" },
              { label: "Threats", value: "threats" },
            ]}
            value={selectedCategory}
            onChange={(value) => setSelectedCategory(value as SwotCategory)}
          />
        )}
      </div>

      <div className={classes.tableSection}>
        {descriptions.length > 0 ? (
          <>
            {descriptions.slice(0, 4).map((item, index) => (
              <div key={index} className={classes.tableItem}>
                <div
                  className={classes.itemDot}
                  style={{ backgroundColor: COLORS[selectedCategory] }}
                />
                <Text className={classes.itemText}>{item}</Text>
              </div>
            ))}
            {descriptions.length > 4 && (
              <button
                className={classes.viewAllButton}
                onClick={() => {
                  window.location.href = `http://akinda.io/symbol/${symbol}?tab=7`;
                }}
              >
                View all
              </button>
            )}
          </>
        ) : (
          <div className={classes.tableItem}>
            <Text className={classes.itemText}>
              No {selectedCategory} data available
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};
