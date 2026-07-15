import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";

/**
 * Returns whether the current user has an active "Investor" pricing plan.
 * Used to decide between the "Enroll" and "Upgrade" CTAs on gated courses.
 */
export function useIsInvestorSubscriber(): boolean {
  const { data: plans } = usePricingPlans();

  if (!plans) return false;

  return plans.some(
    (planData) =>
      planData.plan.user_activated === true &&
      planData.plan.name.toLowerCase().includes("investor")
  );
}
