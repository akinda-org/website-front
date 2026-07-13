/** Plans with duration >= 365 days are treated as annual billing. */
export const ANNUAL_PLAN_DURATION_THRESHOLD = 365;

export const isAnnualPricingPlanDuration = (duration: number | string): boolean =>
  Number(duration) >= ANNUAL_PLAN_DURATION_THRESHOLD;
