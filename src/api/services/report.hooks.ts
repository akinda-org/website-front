import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
} from "./report.api";
import type {
  GetReportsQuery,
  CreateReportRequest,
  UpdateReportRequest,
} from "./report.type";

// Query keys
export const reportKeys = {
  all: ["reports"] as const,
  lists: () => [...reportKeys.all, "list"] as const,
  list: (query: GetReportsQuery) => [...reportKeys.lists(), query] as const,
  details: () => [...reportKeys.all, "detail"] as const,
  detail: (id: string) => [...reportKeys.details(), id] as const,
};

// Get reports list query
export const useReports = (query: GetReportsQuery = {}) => {
  return useQuery({
    queryKey: reportKeys.list(query),
    queryFn: () => getReports(query),
  });
};

// Get report by ID query
export const useReport = (id: string) => {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => getReportById(id),
    enabled: !!id, // Only run if id is truthy
  });
};

// Create report mutation
export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReportRequest) => createReport(data),
    onSuccess: () => {
      // Invalidate reports list queries
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
    onError: (error) => {
      console.error("Create report failed:", error);
    },
  });
};

// Update report mutation
export const useUpdateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateReportRequest, "id">;
    }) => updateReport({ id, data }),
    onSuccess: (_, variables) => {
      // Invalidate specific report detail
      queryClient.invalidateQueries({
        queryKey: reportKeys.detail(variables.id),
      });
      // Invalidate reports list queries
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
    onError: (error) => {
      console.error("Update report failed:", error);
    },
  });
};

// Delete report mutation
export const useDeleteReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteReport(id),
    onSuccess: () => {
      // Invalidate reports list queries
      queryClient.invalidateQueries({ queryKey: reportKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete report failed:", error);
    },
  });
};
