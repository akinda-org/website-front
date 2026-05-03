import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWebinars,
  getWebinarById,
  createWebinar,
  updateWebinar,
  deleteWebinar,
} from "./webinar.api";
import type {
  GetWebinarsQuery,
  CreateWebinarRequest,
  UpdateWebinarRequest,
} from "./webinar.type";

// Query keys
export const webinarKeys = {
  all: ["webinars"] as const,
  lists: () => [...webinarKeys.all, "list"] as const,
  list: (query: GetWebinarsQuery) => [...webinarKeys.lists(), query] as const,
  details: () => [...webinarKeys.all, "detail"] as const,
  detail: (id: string) => [...webinarKeys.details(), id] as const,
};

// Get webinars list query
export const useWebinars = (
  query: GetWebinarsQuery = {},
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: webinarKeys.list(query),
    queryFn: () => getWebinars(query),
    enabled: options?.enabled ?? true,
  });
};

// Get webinar by ID query
export const useWebinar = (id: string) => {
  return useQuery({
    queryKey: webinarKeys.detail(id),
    queryFn: () => getWebinarById(id),
    enabled: !!id, // Only run if id is truthy
  });
};

// Create webinar mutation
export const useCreateWebinar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateWebinarRequest) => createWebinar(data),
    onSuccess: () => {
      // Invalidate webinars list queries
      queryClient.invalidateQueries({ queryKey: webinarKeys.lists() });
    },
    onError: (error) => {
      console.error("Create webinar failed:", error);
    },
  });
};

// Update webinar mutation
export const useUpdateWebinar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateWebinarRequest, "id">;
    }) => updateWebinar({ id, data }),
    onSuccess: (_, variables) => {
      // Invalidate specific webinar detail
      queryClient.invalidateQueries({
        queryKey: webinarKeys.detail(variables.id),
      });
      // Invalidate webinars list queries
      queryClient.invalidateQueries({ queryKey: webinarKeys.lists() });
    },
    onError: (error) => {
      console.error("Update webinar failed:", error);
    },
  });
};

// Delete webinar mutation
export const useDeleteWebinar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteWebinar(id),
    onSuccess: () => {
      // Invalidate webinars list queries
      queryClient.invalidateQueries({ queryKey: webinarKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete webinar failed:", error);
    },
  });
};
