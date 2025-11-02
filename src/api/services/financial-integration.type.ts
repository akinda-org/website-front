// Financial Integration types

// Income Statement data item
export interface IncomeStatementItem {
  acceptedDate: string;
  bottomLineNetIncome: number;
  cik: string;
  costAndExpenses: number;
  costOfRevenue: number;
  date: string;
  depreciationAndAmortization: number;
  ebit: number;
  ebitda: number;
  eps: number;
  epsDiluted: number;
  filingDate: string;
  fiscalYear: string;
  generalAndAdministrativeExpenses: number;
  grossProfit: number;
  incomeBeforeTax: number;
  incomeTaxExpense: number;
  interestExpense: number;
  interestIncome: number;
  netIncome: number;
  netIncomeDeductions: number;
  netIncomeFromContinuingOperations: number;
  netIncomeFromDiscontinuedOperations: number;
  netInterestIncome: number;
  nonOperatingIncomeExcludingInterest: number;
  operatingExpenses: number;
  operatingIncome: number;
  otherAdjustmentsToNetIncome: number;
  otherExpenses: number;
  period: string;
  reportedCurrency: string;
  researchAndDevelopmentExpenses: number;
  revenue: number;
  sellingAndMarketingExpenses: number;
  sellingGeneralAndAdministrativeExpenses: number;
  symbol: string;
  totalOtherIncomeExpensesNet: number;
  weightedAverageShsOut: number;
  weightedAverageShsOutDil: number;
}

// Income Statement query parameters
export interface GetIncomeStatementQuery {
  symbol: string;
  period: string;
}

// Income Statement response
export interface GetIncomeStatementResponse {
  data: IncomeStatementItem[];
  error: string;
  message: string;
  success: boolean;
}

