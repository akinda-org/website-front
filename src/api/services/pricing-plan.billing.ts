/** Plans with duration >= 365 days are treated as annual billing. */
export const ANNUAL_PLAN_DURATION_THRESHOLD = 365;

export const isAnnualPricingPlanDuration = (duration: number): boolean =>
  duration >= ANNUAL_PLAN_DURATION_THRESHOLD;
