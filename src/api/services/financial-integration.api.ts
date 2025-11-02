import api from "../auth/api";
import type {
  GetIncomeStatementQuery,
  GetIncomeStatementResponse,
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

