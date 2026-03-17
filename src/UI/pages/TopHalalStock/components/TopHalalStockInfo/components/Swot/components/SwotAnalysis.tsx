import type { TabsProps } from "antd";
import { useEffect, useMemo, useState } from "react";
import { createUseStyles } from "react-jss";
import { useParams } from "react-router-dom";
import {
  getTabTokenEnabled,
  setTabAccessToken,
  setTabTokenEnabled,
} from "../../../../../../../../api/auth/tabAccessTokenStore";
import { useTrackTabAccess } from "../../../../../../../../api/services/tabs.hooks";
import type { TrackTabAccessResponse } from "../../../../../../../../api/services/tabs.type";
import { is402Error } from "../../../../../../../../api/utils/error.utils";
import { useSwotScore } from "../../../../../../../../api/services/financial-integration.hooks";
import { LockDisplay } from "../../../../../../../components/LockDisplay/LockDisplay";
import { Color } from "../../../../../../../../assets/colors";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";
import Tabs from "../../../../../../../components/CustomAntdComponents/Tabs";
import CustomSelect, {
  type OptionType,
} from "../../../../../../../components/CustomSelect/CustomSelect";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    backgroundColor: "#ffffff",
    padding: "20px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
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
    color: "#535862",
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
    borderTop: `1px solid ${Color.border.secondary}`,
  },
  selectContainer: {
    padding: "16px 24px",
    borderTop: `1px solid ${Color.border.secondary}`,
    "@media (max-width: 991px)": {
      padding: "12px 16px",
    },
  },
  contentList: {
    border: `1px solid ${Color.border.secondary}`,
    borderTop: "none",
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "16px 24px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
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
    color: "#6B7280",
  },
  empty: {
    padding: "40px",
    textAlign: "center",
    color: "#6B7280",
  },
});

type SwotCategory = "Strength" | "Weakness" | "Opportunity" | "Threats";

export const SwotAnalysis = () => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const { symbol = "" } = useParams<{ symbol: string }>();
  const [selectedCategory, setSelectedCategory] =
    useState<SwotCategory>("Strength");
  const { mutateAsync: trackTabAccess, isPending } = useTrackTabAccess();
  const [hasToken, setHasToken] = useState(false);
  const [showLockDisplay, setShowLockDisplay] = useState(false);

  useEffect(() => {
    if (!symbol) return;

    let cancelled = false;
    trackTabAccess({ tabType: "swot_analyses", symbol })
      .then((response: TrackTabAccessResponse) => {
        if (cancelled) return;
        const token =
          (response?.data as Record<string, unknown>)?.token ?? response?.data;
        if (response?.success && token) {
          setTabAccessToken(String(token));
          setTabTokenEnabled(true);
          setHasToken(true);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (is402Error(error)) {
          setShowLockDisplay(true);
        }
      });

    return () => {
      cancelled = true;
      setTabAccessToken(null);
      setTabTokenEnabled(false);
    };
  }, [symbol, trackTabAccess]);

  const { data: swotData, isLoading } = useSwotScore(
    { symbol: symbol || "" },
    { enabled: getTabTokenEnabled() }
  );

  const categoryOptions: OptionType[] = useMemo(
    () => [
      { label: "Strength", value: "Strength" },
      { label: "Weakness", value: "Weakness" },
      { label: "Opportunity", value: "Opportunity" },
      { label: "Threats", value: "Threats" },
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
        { name: "Strength", value: 0, color: "#2563EB" },
        { name: "Weakness", value: 0, color: "#F59E0B" },
        { name: "Opportunity", value: 0, color: "#10B981" },
        { name: "Threats", value: 0, color: "#EF4444" },
      ];
    }

    const data = swotData.data;
    return [
      {
        name: "Strength",
        value: data.strengths ?? 0,
        color: "#2563EB",
      },
      {
        name: "Weakness",
        value: data.weaknesses ?? 0,
        color: "#F59E0B",
      },
      {
        name: "Opportunity",
        value: data.opportunities ?? 0,
        color: "#10B981",
      },
      {
        name: "Threats",
        value: data.threats ?? 0,
        color: "#EF4444",
      },
    ];
  }, [swotData]);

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
      label: "Strength",
    },
    {
      key: "Weakness",
      label: "Weakness",
    },
    {
      key: "Opportunity",
      label: "Opportunity",
    },
    {
      key: "Threats",
      label: "Threats",
    },
  ];

  const handleTabChange = (activeKey: string) => {
    setSelectedCategory(activeKey as SwotCategory);
  };

  const descriptions = getCategoryDescriptions(selectedCategory);

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isPending || !hasToken) {
    return (
      <div className={classes.container}>
        <div className={classes.header}>
          <h3 className={classes.title}>SWOT Analysis</h3>
        </div>
        <div className={classes.loading}>Loading...</div>
      </div>
    );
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
            placeholder="Select category"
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
            <span>No {selectedCategory.toLowerCase()} data available</span>
          </div>
        )}
      </div>
    </div>
  );
};
