import api from "../auth/api";
import type {
  GetIncomeStatementQuery,
  GetIncomeStatementResponse,
  GetBalanceSheetQuery,
  GetBalanceSheetResponse,
  GetCashFlowStatementQuery,
  GetCashFlowStatementResponse,
  GetRatiosQuery,
  GetRatiosResponse,
} from "./financial-integration.type";

// Get income statement
export const getIncomeStatement = async (
  query: GetIncomeStatementQuery
): Promise<GetIncomeStatementResponse> => {
  const response = await api.get<GetIncomeStatementResponse>(
    "/financial-integration/income-statement",
    {
      params: query,
    }
  );
  return response.data;
};

// Get balance sheet
export const getBalanceSheet = async (
  query: GetBalanceSheetQuery
): Promise<GetBalanceSheetResponse> => {
  const response = await api.get<GetBalanceSheetResponse>(
    "/financial-integration/balance-sheet",
    {
      params: query,
    }
  );
  return response.data;
};

// Get cash flow statement
export const getCashFlowStatement = async (
  query: GetCashFlowStatementQuery
): Promise<GetCashFlowStatementResponse> => {
  const response = await api.get<GetCashFlowStatementResponse>(
    "/financial-integration/cash-flow-statement",
    {
      params: query,
    }
  );
  return response.data;
};

// Get ratios
export const getRatios = async (
  query: GetRatiosQuery
): Promise<GetRatiosResponse> => {
  const response = await api.get<GetRatiosResponse>(
    "/financial-integration/ratios",
    {
      params: query,
    }
  );
  return response.data;
};
