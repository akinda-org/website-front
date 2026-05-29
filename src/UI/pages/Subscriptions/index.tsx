import { Divider, Flex, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import styles from "./index.module.css";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import type {
  PricingPlanFeature,
  PricingPlanWithFeatures,
} from "../../../api/services/pricing-plan.type";
import { PathGenerators } from "../../../router/paths";
import { UserSubscriptionInfo } from "./components/UserSubscriptionInfo";
import SubscriptionPlansTable, {
  type BillingPeriod,
  type FeatureCellValue,
  type FeatureGroupVM,
  type PlanColumnVM,
  type PlanCtaVariant,
} from "./components/SubscriptionPlansTable";
import {
  trackSubscriptionPlanSelected,
  trackSubscriptionPlansViewed,
} from "../../../analytics/amplitude";

const ANNUAL_DURATION_THRESHOLD = 360;

const isAnnualPlan = (plan: PricingPlanWithFeatures) =>
  plan.plan.duration >= ANNUAL_DURATION_THRESHOLD;

function getPlanButtonVariant(
  planData: PricingPlanWithFeatures,
  currentActivatedPlan: PricingPlanWithFeatures | undefined,
): PlanCtaVariant {
  if (planData.plan.user_activated === true) {
    return "current";
  }
  if (!currentActivatedPlan) {
    return "start";
  }
  const currentPrice = currentActivatedPlan.plan.price;
  const planPrice = planData.plan.price;
  if (planPrice > currentPrice) return "upgrade";
  if (planPrice < currentPrice) return "downgrade";
  return "start";
}

/** Convert a raw feature value string into a typed cell value. */
function parseCellValue(
  value: string | null | undefined,
  type?: string,
): FeatureCellValue {
  if (value == null || value === "" || value === "-") {
    return { kind: "boolean", value: false };
  }
  const lower = value.toLowerCase();

  if (type === "boolean") {
    if (lower === "true" || value === "1") return { kind: "boolean", value: true };
    if (lower === "false" || value === "0") return { kind: "boolean", value: false };
    return { kind: "text", value };
  }

  if (type === "quota" || type === "limit") {
    if (lower === "unlimited") return { kind: "number", value: null };
    const num = Number(value);
    if (!Number.isNaN(num)) {
      return num === 0
        ? { kind: "boolean", value: false }
        : { kind: "number", value: num };
    }
    return { kind: "text", value };
  }

  // Auto-detect when the API type is missing/unknown.
  if (lower === "true" || lower === "yes") return { kind: "boolean", value: true };
  if (lower === "false" || lower === "no") return { kind: "boolean", value: false };
  if (lower === "unlimited") return { kind: "number", value: null };
  const num = Number(value);
  if (!Number.isNaN(num)) {
    return num === 0
      ? { kind: "boolean", value: false }
      : { kind: "number", value: num };
  }
  return { kind: "text", value };
}

function Subscriptions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: pricingPlansData, isLoading } = usePricingPlans();

  const sortedPlans = useMemo(() => {
    if (!pricingPlansData) return [];
    return [...pricingPlansData]
      .filter((planData) => planData.plan.activated)
      .sort((a, b) => a.plan.position - b.plan.position);
  }, [pricingPlansData]);

  // Detect whether the data has both monthly and annual variants.
  const hasMonthly = useMemo(
    () => sortedPlans.some((p) => !isAnnualPlan(p)),
    [sortedPlans],
  );
  const hasAnnual = useMemo(
    () => sortedPlans.some((p) => isAnnualPlan(p)),
    [sortedPlans],
  );
  const showToggle = hasMonthly && hasAnnual;

  const [period, setPeriod] = useState<BillingPeriod>("annual");

  // Default the toggle to whichever period the data actually offers.
  useEffect(() => {
    if (showToggle) return;
    setPeriod(hasAnnual ? "annual" : "monthly");
  }, [showToggle, hasAnnual]);

  // Plans visible for the current period. When the backend ships a single
  // billing period the toggle is hidden and we show every plan as-is.
  const visiblePlans = useMemo(() => {
    if (!showToggle) return sortedPlans;
    // Group by name (position order) and pick the variant for the period,
    // falling back to the other period when a plan exists only once (e.g. Free).
    const order: string[] = [];
    const byName = new Map<
      string,
      { monthly?: PricingPlanWithFeatures; annual?: PricingPlanWithFeatures }
    >();
    sortedPlans.forEach((p) => {
      const slot = byName.get(p.plan.name) ?? {};
      if (isAnnualPlan(p)) slot.annual = p;
      else slot.monthly = p;
      if (!byName.has(p.plan.name)) order.push(p.plan.name);
      byName.set(p.plan.name, slot);
    });
    return order
      .map((name) => {
        const slot = byName.get(name);
        if (!slot) return undefined;
        return period === "annual"
          ? (slot.annual ?? slot.monthly)
          : (slot.monthly ?? slot.annual);
      })
      .filter((p): p is PricingPlanWithFeatures => Boolean(p));
  }, [showToggle, sortedPlans, period]);

  const currentActivatedPlan = useMemo(
    () => sortedPlans.find((p) => p.plan.user_activated === true),
    [sortedPlans],
  );

  useEffect(() => {
    if (!isLoading && sortedPlans.length > 0) {
      trackSubscriptionPlansViewed();
    }
  }, [isLoading, sortedPlans.length]);

  const planButtonLabel = (variant: PlanCtaVariant): string => {
    const keys: Record<PlanCtaVariant, string> = {
      current: "pages.subscriptions.buttons.currentPlan",
      start: "pages.subscriptions.buttons.getStarted",
      upgrade: "pages.subscriptions.buttons.upgrade",
      downgrade: "pages.subscriptions.buttons.downgrade",
    };
    return t(keys[variant]);
  };

  // Build the plan columns for the table.
  const planColumns: PlanColumnVM[] = useMemo(
    () =>
      visiblePlans.map((p) => {
        const variant = getPlanButtonVariant(p, currentActivatedPlan);
        return {
          id: p.plan.id,
          name: p.plan.name,
          price: p.plan.price,
          originalPrice: null,
          periodLabel: isAnnualPlan(p)
            ? t("pages.subscriptions.perYear")
            : t("pages.subscriptions.perMonth"),
          cta: {
            label: planButtonLabel(variant),
            variant,
            disabled: variant === "current",
            hidden: false,
          },
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visiblePlans, currentActivatedPlan, t],
  );

  // Build a single flat list of feature rows (no category grouping).
  const featureGroups: FeatureGroupVM[] = useMemo(() => {
    const base = visiblePlans[0];
    if (!base?.feature_list) return [];

    const sortedDefs = [...base.feature_list].sort((a, b) => a.order - b.order);

    const findValue = (
      plan: PricingPlanWithFeatures,
      def: PricingPlanFeature,
    ) =>
      plan.feature_list?.find((f) => f.feature_key === def.feature_key) ?? null;

    const features = sortedDefs.map((def) => {
      const values: Record<number, FeatureCellValue> = {};
      visiblePlans.forEach((plan) => {
        const feature = findValue(plan, def);
        values[plan.plan.id] = parseCellValue(
          feature?.value,
          feature?.type ?? def.type,
        );
      });

      return {
        key: def.feature_key,
        label: def.feature_title,
        description: def.feature_description || undefined,
        values,
      };
    });

    if (features.length === 0) return [];
    return [{ id: "features", title: "", features }];
  }, [visiblePlans]);

  const handleSelect = (planId: number) => {
    const planData = visiblePlans.find((p) => p.plan.id === planId);
    if (!planData) return;
    const variant = getPlanButtonVariant(planData, currentActivatedPlan);
    if (variant === "current") return;
    trackSubscriptionPlanSelected({
      plan_id: planData.plan.id,
      plan_name: planData.plan.name,
      action: variant,
      price: planData.plan.price,
    });
    navigate(PathGenerators.PAYMENT_DETAILS(planData.plan.id));
  };

  if (isLoading) {
    return (
      <div className={styles.loading}>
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

  return (
    <div>
      <Flex align="center" justify="space-between">
        <PageTitle withoutMb>{t("pages.subscriptions.pageTitle")}</PageTitle>
      </Flex>
      <UserSubscriptionInfo />
      <Divider />
      <SubscriptionPlansTable
        plans={planColumns}
        groups={featureGroups}
        billing={{
          show: showToggle,
          period,
          monthlyLabel: t("pages.subscriptions.billingToggle.monthly"),
          annualLabel: t("pages.subscriptions.billingToggle.annual"),
          onChange: setPeriod,
        }}
        onSelect={handleSelect}
        unlimitedLabel={t("pages.subscriptions.unlimited")}
      />
    </div>
  );
}

export default Subscriptions;
