import { Divider, Flex, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import styles from "./index.module.css";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import { isAnnualPricingPlanDuration } from "../../../api/services/pricing-plan.billing";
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

const isAnnualPlan = (plan: PricingPlanWithFeatures) =>
  isAnnualPricingPlanDuration(plan.plan.duration);

/** Normalize plan names so "Standard" matches "Standart Y" / "Standard Annual". */
function normalizePlanFamilyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s*(yearly|annual|year|y)\s*$/i, "")
    .replace(/[^a-z0-9]+/g, "");
}

function findMonthlyCounterpart(
  annual: PricingPlanWithFeatures,
  monthlyPlans: PricingPlanWithFeatures[],
): PricingPlanWithFeatures | undefined {
  const family = normalizePlanFamilyName(annual.plan.name);
  const byName = monthlyPlans.find(
    (m) => normalizePlanFamilyName(m.plan.name) === family,
  );
  if (byName) return byName;

  // Soft match: monthly name is a prefix/suffix of the annual family (typos like Standart/Standard).
  const soft = monthlyPlans.find((m) => {
    const mFamily = normalizePlanFamilyName(m.plan.name);
    return (
      mFamily.length >= 4 &&
      (family.startsWith(mFamily.slice(0, 4)) ||
        mFamily.startsWith(family.slice(0, 4)))
    );
  });
  return soft;
}

/** Yearly cost if the user paid the matching monthly plan for 12 months. */
function getYearlyFromMonthly(
  annual: PricingPlanWithFeatures,
  monthlyPlans: PricingPlanWithFeatures[],
): number | null {
  if (annual.plan.price <= 0) return null;
  const monthly = findMonthlyCounterpart(annual, monthlyPlans);
  if (!monthly || monthly.plan.price <= 0) return null;
  const yearlyFromMonthly = monthly.plan.price * 12;
  return yearlyFromMonthly > annual.plan.price ? yearlyFromMonthly : null;
}

/** Largest % off across active annual plans vs their monthly counterparts. */
function getMaxAnnualDiscountPercent(
  annualPlans: PricingPlanWithFeatures[],
  monthlyPlans: PricingPlanWithFeatures[],
): number | null {
  let maxPercent = 0;
  for (const annual of annualPlans) {
    const yearlyFromMonthly = getYearlyFromMonthly(annual, monthlyPlans);
    if (yearlyFromMonthly == null) continue;
    const percent = Math.round(
      ((yearlyFromMonthly - annual.plan.price) / yearlyFromMonthly) * 100,
    );
    if (percent > maxPercent) maxPercent = percent;
  }
  return maxPercent > 0 ? maxPercent : null;
}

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
      .filter(
        (planData): planData is PricingPlanWithFeatures & { plan: NonNullable<PricingPlanWithFeatures["plan"]> } =>
          planData.plan != null && planData.plan.activated,
      )
      .sort((a, b) => a.plan.position - b.plan.position);
  }, [pricingPlansData]);

  const [period, setPeriod] = useState<BillingPeriod>("annual");

  const currentActivatedPlan = useMemo(
    () => sortedPlans.find((p) => p.plan.user_activated === true),
    [sortedPlans],
  );

  const monthlyPlans = useMemo(
    () => sortedPlans.filter((p) => !isAnnualPlan(p)),
    [sortedPlans],
  );

  const annualPlans = useMemo(
    () => sortedPlans.filter((p) => isAnnualPlan(p)),
    [sortedPlans],
  );

  const maxAnnualDiscountPercent = useMemo(
    () => getMaxAnnualDiscountPercent(annualPlans, monthlyPlans),
    [annualPlans, monthlyPlans],
  );

  // Plans visible for the selected billing tab (duration >= 365 → annual).
  const visiblePlans = useMemo(
    () =>
      sortedPlans.filter((p) =>
        period === "annual" ? isAnnualPlan(p) : !isAnnualPlan(p),
      ),
    [sortedPlans, period],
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
        const annual = isAnnualPlan(p);
        const isPaid = p.plan.price > 0;
        const originalPrice =
          annual && isPaid ? getYearlyFromMonthly(p, monthlyPlans) : null;
        const showSaveBadge =
          annual && isPaid && maxAnnualDiscountPercent != null;

        return {
          id: p.plan.id,
          name: p.plan.name,
          price: p.plan.price,
          originalPrice,
          saveBadge: showSaveBadge
            ? t("pages.subscriptions.billingToggle.saveUpTo", {
                percent: maxAnnualDiscountPercent,
              })
            : null,
          periodLabel: annual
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
    [
      visiblePlans,
      monthlyPlans,
      currentActivatedPlan,
      maxAnnualDiscountPercent,
      t,
    ],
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
      <UserSubscriptionInfo onScrollToPlans={() => setPeriod("annual")} />
      <Divider />
      <SubscriptionPlansTable
        plans={planColumns}
        groups={featureGroups}
        billing={{
          show: true,
          period,
          monthlyLabel: t("pages.subscriptions.billingToggle.monthly"),
          annualLabel: t("pages.subscriptions.billingToggle.annual"),
          onChange: setPeriod,
        }}
        emptyMessage={
          period === "annual"
            ? t("pages.subscriptions.billingEmptyAnnual")
            : t("pages.subscriptions.billingEmptyMonthly")
        }
        onSelect={handleSelect}
        unlimitedLabel={t("pages.subscriptions.unlimited")}
      />
    </div>
  );
}

export default Subscriptions;
