import { Divider, Flex, Spin, Tooltip } from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import Plan, { type PlanButtonVariant } from "./components/Plan";
import styles from "./index.module.css";
import { HelpCircleIcon, CheckCircleIcon } from "../../../assets/icons";
import BooleanValue from "./components/BooleanValue";
import NumberValue from "./components/NumberValue";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import type { PricingPlanFeature } from "../../../api/services/pricing-plan.type";
import { useEffect, useMemo, type CSSProperties } from "react";
import { PathGenerators } from "../../../router/paths";
import { UserSubscriptionInfo } from "./components/UserSubscriptionInfo";
import {
  trackSubscriptionPlanSelected,
  trackSubscriptionPlansViewed,
  type SubscriptionPlanAction,
} from "../../../analytics/amplitude";

function getPlanButtonVariant(
  planData: {
    plan: { user_activated?: boolean; price: number };
  },
  currentActivatedPlan:
    | { plan: { price: number } }
    | undefined,
): PlanButtonVariant {
  if (planData.plan.user_activated === true) {
    return "current";
  }
  if (!currentActivatedPlan) {
    return "start";
  }
  const currentPrice = currentActivatedPlan.plan.price;
  const planPrice = planData.plan.price;
  if (planPrice > currentPrice) {
    return "upgrade";
  }
  if (planPrice < currentPrice) {
    return "downgrade";
  }
  return "start";
}

function Subscriptions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: pricingPlansData, isLoading } = usePricingPlans();

  // Sort plans by position and filter only activated plans
  const sortedPlans = useMemo(() => {
    if (!pricingPlansData) return [];
    return [...pricingPlansData]
      .filter((planData) => planData.plan.activated)
      .sort((a, b) => a.plan.position - b.plan.position);
  }, [pricingPlansData]);

  // Extract unique features from all plans and sort by order
  const sortedFeatures = useMemo(() => {
    if (sortedPlans.length === 0) return [];
    const firstPlan = sortedPlans[0];
    if (!firstPlan.feature_list) return [];
    return [...firstPlan.feature_list].sort((a, b) => a.order - b.order);
  }, [sortedPlans]);

  // Group features by category (if needed) - for now we'll use all features
  const featuresByCategory = useMemo(() => {
    const categoryMap: Record<string, PricingPlanFeature[]> = {};
    sortedFeatures.forEach((feature) => {
      // Extract category from feature_description or use default
      const category = t("pages.subscriptions.featureCategoryDefault");
      if (!categoryMap[category]) {
        categoryMap[category] = [];
      }
      categoryMap[category].push(feature);
    });
    return categoryMap;
  }, [sortedFeatures, t]);

  // Find current activated plan (must be before conditional returns)
  const currentActivatedPlan = useMemo(() => {
    if (sortedPlans.length === 0) return undefined;
    return sortedPlans.find(
      (planData) => planData.plan.user_activated === true,
    );
  }, [sortedPlans]);

  useEffect(() => {
    if (!isLoading && sortedPlans.length > 0) {
      trackSubscriptionPlansViewed();
    }
  }, [isLoading, sortedPlans.length]);

  const handlePlanSelect = (
    planData: (typeof sortedPlans)[number],
    action: SubscriptionPlanAction,
  ) => {
    trackSubscriptionPlanSelected({
      plan_id: planData.plan.id,
      plan_name: planData.plan.name,
      action,
      price: planData.plan.price,
    });
    navigate(PathGenerators.PAYMENT_DETAILS(planData.plan.id));
  };

  // Helper function to get full feature for a plan
  const getFeature = (
    planId: number,
    featureKey: string,
  ): PricingPlanFeature | null => {
    const planData = sortedPlans.find((p) => p.plan.id === planId);
    if (!planData || !planData.feature_list) return null;
    const feature = planData.feature_list.find(
      (f) => f.feature_key === featureKey,
    );
    return feature || null;
  };

  // Helper function to parse feature value
  const parseFeatureValue = (
    value: string | null,
    featureType?: string,
  ): {
    type: "boolean" | "number" | "text";
    parsed: boolean | number | null;
  } => {
    if (!value || value === "-" || value === "") {
      return { type: "number", parsed: null };
    }

    // PRIORITY 1: Check API type first
    if (featureType === "boolean") {
      if (value.toLowerCase() === "true" || value === "1") {
        return { type: "boolean", parsed: true };
      }
      if (value.toLowerCase() === "false" || value === "0") {
        return { type: "boolean", parsed: false };
      }
      // If boolean type but value is not parseable, show as text
      return { type: "text", parsed: null };
    }

    if (featureType === "quota" || featureType === "limit") {
      if (value.toLowerCase() === "unlimited") {
        return { type: "number", parsed: null };
      }
      const numValue = Number(value);
      if (!isNaN(numValue)) {
        return { type: "number", parsed: numValue };
      }
      // If quota/limit type but value is not a number, show as text
      return { type: "text", parsed: null };
    }

    // PRIORITY 2: Fallback to auto-detection if no API type or unknown type
    if (value.toLowerCase() === "true" || value.toLowerCase() === "yes") {
      return { type: "boolean", parsed: true };
    }
    if (value.toLowerCase() === "false" || value.toLowerCase() === "no") {
      return { type: "boolean", parsed: false };
    }
    if (value.toLowerCase() === "unlimited") {
      return { type: "number", parsed: null };
    }
    const numValue = Number(value);
    if (!isNaN(numValue)) {
      return { type: "number", parsed: numValue };
    }

    return { type: "text", parsed: null };
  };

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (sortedPlans.length === 0) {
    return (
      <div>
        <PageTitle withoutMb>{t("pages.subscriptions.pageTitle")}</PageTitle>
        <Divider />
        <div className={styles.emptyPlans}>
          <div className={styles.emptyPlansTitle}>
            {t("pages.subscriptions.noPlansTitle")}
          </div>
          <div className={styles.emptyPlansHint}>
            {t("pages.subscriptions.noPlansHint")}
          </div>
        </div>
      </div>
    );
  }

  const plansCount = sortedPlans.length;
  const planGridStyle = {
    "--plan-count": plansCount,
  } as CSSProperties;

  const planButtonLabel = (variant: PlanButtonVariant): string => {
    const keys: Record<PlanButtonVariant, string> = {
      current: "pages.subscriptions.buttons.currentPlan",
      start: "pages.subscriptions.buttons.getStarted",
      upgrade: "pages.subscriptions.buttons.upgrade",
      downgrade: "pages.subscriptions.buttons.downgrade",
    };
    return t(keys[variant]);
  };

  return (
    <div>
      <Flex align="center" justify="space-between">
        <PageTitle withoutMb>{t("pages.subscriptions.pageTitle")}</PageTitle>
      </Flex>
      <UserSubscriptionInfo />
      <Divider />
      <div
        className={styles.subscriptionPlans}
        style={planGridStyle}
      >
        <div></div>
        {sortedPlans.map((planData) => {
          const periodLabel =
            planData.plan.duration === 365
              ? t("pages.subscriptions.perYear")
              : t("pages.subscriptions.perMonth");
          const buttonVariant = getPlanButtonVariant(
            planData,
            currentActivatedPlan,
          );
          const buttonText = planButtonLabel(buttonVariant);
          const isCurrentPlan = planData.plan.user_activated === true;
          const shouldHideButton =
            planData.plan.name === "Free" && buttonVariant === "downgrade";

          return (
            <Plan
              name={planData.plan.name}
              key={planData.plan.id}
              price={planData.plan.price}
              periodLabel={periodLabel}
              buttonText={buttonText}
              buttonVariant={buttonVariant}
              isCurrentPlan={isCurrentPlan}
              hideButton={shouldHideButton}
              onButtonClick={() => {
                if (buttonVariant !== "current") {
                  handlePlanSelect(planData, buttonVariant);
                }
              }}
            />
          );
        })}
      </div>
      {Object.entries(featuresByCategory).map(([category, features]) => (
        <div key={category} className={styles.sections}>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>{category}</div>
            <div className={styles.sectionRows}>
              {features.map((feature) => (
                <div
                  key={feature.feature_key}
                  className={styles.sectionRow}
                  style={planGridStyle}
                >
                  <div className={styles.sectionRowTitle}>
                    {feature.feature_title}{" "}
                    <Tooltip title={feature.feature_description}>
                      {" "}
                      <HelpCircleIcon />
                    </Tooltip>
                  </div>
                  {sortedPlans.map((planData) => {
                    const featureData = getFeature(
                      planData.plan.id,
                      feature.feature_key,
                    );
                    const featureValue = featureData?.value || null;
                    const parsed = parseFeatureValue(
                      featureValue,
                      featureData?.type,
                    );

                    return (
                      <div key={planData.plan.id} className={styles.value}>
                        {parsed.type === "boolean" ? (
                          <BooleanValue
                            isEditable={false}
                            value={parsed.parsed as boolean}
                          />
                        ) : parsed.type === "number" ? (
                          <NumberValue
                            isEditable={false}
                            value={parsed.parsed as number | null}
                          />
                        ) : (
                          <span className={styles.featureTextFallback}>
                            {featureValue || "-"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <div
        className={styles.getStartedButtons}
        style={planGridStyle}
      >
        <div></div>
        {sortedPlans.map((planData) => {
          const buttonVariant = getPlanButtonVariant(
            planData,
            currentActivatedPlan,
          );
          const buttonText = planButtonLabel(buttonVariant);
          const isCurrentPlan = planData.plan.user_activated === true;
          const shouldHideButton =
            planData.plan.name === "Free" && buttonVariant === "downgrade";

          const getButtonClassName = () => {
            if (buttonVariant === "current") {
              return `${styles.getStartedButton} ${styles.currentPlan}`;
            }
            if (buttonVariant === "downgrade") {
              return `${styles.getStartedButton} ${styles.downgrade}`;
            }
            if (buttonVariant === "upgrade") {
              return `${styles.getStartedButton} ${styles.upgrade}`;
            }
            return styles.getStartedButton;
          };

          if (shouldHideButton) {
            return <div key={planData.plan.id} />;
          }

          return (
            <button
              key={planData.plan.id}
              onClick={() => {
                if (buttonVariant !== "current") {
                  handlePlanSelect(planData, buttonVariant);
                }
              }}
              className={getButtonClassName()}
              disabled={isCurrentPlan}
            >
              {buttonVariant === "current" && (
                <CheckCircleIcon style={{ marginRight: "8px" }} />
              )}
              {buttonText}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Subscriptions;
