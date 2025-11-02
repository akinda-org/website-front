import { useQuery } from "@tanstack/react-query";
import { getIncomeStatement } from "./financial-integration.api";
import type { GetIncomeStatementQuery } from "./financial-integration.type";

// Query keys
export const financialIntegrationKeys = {
  all: ["financial-integration"] as const,
  incomeStatement: (query: GetIncomeStatementQuery) =>
    [...financialIntegrationKeys.all, "income-statement", query] as const,
};

// Get income statement query
export const useIncomeStatement = (query: GetIncomeStatementQuery) => {
  return useQuery({
    queryKey: financialIntegrationKeys.incomeStatement(query),
    queryFn: () => getIncomeStatement(query),
    enabled: !!query.symbol && !!query.period, // Only run if both symbol and period are provided
  });
};

