/**
 * Monthly compound growth with end-of-month contributions.
 * Each month: balance = balance × (1 + r) + PMT, where r = (APR/100)/12.
 */

export interface CompoundGrowthInput {
  initial: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
}

export interface YearBreakdownRow {
  year: number;
  /** Cumulative money put in (initial + monthly × 12 × year) */
  contributed: number;
  /** Portfolio value at end of year */
  portfolio: number;
  /** portfolio - contributed */
  growth: number;
}

export interface CompoundGrowthResult {
  finalBalance: number;
  totalContributed: number;
  interestEarned: number;
  balanceByYear: { year: number; balance: number }[];
  yearlyBreakdown: YearBreakdownRow[];
}

export function computeCompoundGrowth(
  input: CompoundGrowthInput,
): CompoundGrowthResult {
  const initial = Math.max(0, input.initial);
  const monthlyContribution = Math.max(0, input.monthlyContribution);
  const annualRatePercent = input.annualRatePercent;
  const years = Math.max(0, input.years);
  const months = Math.max(0, Math.round(years * 12));

  const monthlyRate = annualRatePercent / 100 / 12;

  let balance = initial;
  const balanceByYear: { year: number; balance: number }[] = [
    { year: 0, balance: initial },
  ];

  for (let m = 1; m <= months; m++) {
    if (monthlyRate === 0) {
      balance += monthlyContribution;
    } else {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
    }
    if (m % 12 === 0) {
      balanceByYear.push({ year: m / 12, balance });
    }
  }

  const totalContributed = initial + monthlyContribution * months;
  const interestEarned = balance - totalContributed;

  const yearlyBreakdown: YearBreakdownRow[] = balanceByYear.map(
    ({ year, balance: portfolio }) => {
      const contributed = initial + monthlyContribution * 12 * year;
      return {
        year,
        contributed,
        portfolio,
        growth: portfolio - contributed,
      };
    },
  );

  return {
    finalBalance: balance,
    totalContributed,
    interestEarned,
    balanceByYear,
    yearlyBreakdown,
  };
}
