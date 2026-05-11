/** Demo-only — replace with API integration later. */

/** Placeholder until `halal_rating` API (integer 1–10). */
export const PLACEHOLDER_HALAL_RATING = 7;

export type ScreeningMetricId =
  | "business-activity"
  | "interest-securities"
  | "interest-debt";

export const demoBusinessActivity = {
  donut: {
    halal: 97.84,
    doubtful: 1.15,
    notHalal: 1.01,
  },
  calculationRows: [
    { labelKey: "halalSalesIncome" as const, value: "97.84%" },
    { labelKey: "doubtfulSalesIncome" as const, value: "1.15%" },
    { labelKey: "nonHalalSalesIncome" as const, value: "1.01%" },
    {
      labelKey: "totalRevenue" as const,
      value: "100%",
      highlight: true,
    },
  ],
  formula: {
    line1: "Not Halal Business Activity Percentage =",
    line2:
      "( Not Halal Sales & Income + Doubtful Sales & Income ) / ( Total Revenue )",
    example: "4.91B / 227.26B = 2.16%",
  },
  grossSalesHalal: {
    headerPct: "93.87%",
    lines: [
      { name: "Data Center", pct: "85.25%" },
      { name: "Gaming", pct: "5.91%" },
      { name: "Professional Visualization", pct: "1.40%" },
      { name: "Automotive", pct: "1.03%" },
      { name: "OEM and Other", pct: "0.27%" },
    ],
  },
  doubtfulBlock: {
    headerPct: "1.15%",
    lines: [{ name: "GeForce NOW game streaming service", pct: "1.15%" }],
  },
  halalIncomeBlock: {
    headerPct: "3.97%",
    lines: [{ name: "Other income", pct: "3.97%" }],
  },
  notHalalIncomeBlock: {
    headerPct: "1.01%",
    lines: [{ name: "Interest income", pct: "1.01%" }],
  },
} as const;

export const demoInterestSecurities = {
  gaugePercent: 1.88,
  pass: true,
  calculationRows: [
    { labelKey: "shortTerm" as const, value: "1.88%" },
    { labelKey: "longTerm" as const, value: "0.00%" },
    {
      labelKey: "totalInterestSecurities" as const,
      value: "1.88%",
      highlight: true,
    },
  ],
  formula: {
    line1: "Interest-bearing securities and assets percentage =",
    line2:
      "( Interest-bearing securities and assets ) / ( Trailing 36-month average market capitalization )",
    example: "49.67B / 2.65T = 1.88%",
  },
} as const;

export const demoInterestDebt = {
  gaugePercent: 0.32,
  pass: true,
  calculationRows: [
    { labelKey: "shortTerm" as const, value: "0.04%" },
    { labelKey: "longTerm" as const, value: "0.28%" },
    {
      labelKey: "totalInterestDebt" as const,
      value: "0.32%",
      highlight: true,
    },
  ],
  formula: {
    line1: "Interest-bearing debt percentage =",
    line2:
      "( Total interest-bearing debt ) / ( Trailing 36-month average market capitalization )",
    example: "8.47B / 2.65T = 0.32%",
  },
} as const;
