import api from "../auth/api";
import type {
  GetReportsQuery,
  GetReportsResponse,
  CreateReportRequest,
  CreateReportResponse,
  UpdateReportRequest,
  UpdateReportResponse,
  GetReportResponse,
} from "./report.type";

// Get reports list with pagination and filters
export const getReports = async (
  query: GetReportsQuery = {}
): Promise<GetReportsResponse> => {
  const response = await api.get<GetReportsResponse>("/reports", {
    params: query,
  });
  return response.data;
};

// Get report by ID
export const getReportById = async (id: string): Promise<GetReportResponse> => {
  const response = await api.get<GetReportResponse>(`/reports/${id}`);
  return response.data;
};

// Create new report
export const createReport = async (
  data: CreateReportRequest
): Promise<CreateReportResponse> => {
  const response = await api.post<CreateReportResponse>("/reports", data);
  return response.data;
};

// Update report by ID
export const updateReport = async ({
  id,
  data,
}: {
  id: string;
  data: Omit<UpdateReportRequest, "id">;
}): Promise<UpdateReportResponse> => {
  const response = await api.put<UpdateReportResponse>(`/reports/${id}`, data);
  return response.data;
};

// Delete report by ID
export const deleteReport = async (id: string): Promise<void> => {
  await api.delete(`/reports/${id}`);
};
