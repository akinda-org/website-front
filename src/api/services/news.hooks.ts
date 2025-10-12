import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getNewsList,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
} from "./news.api";
import type {
  GetNewsQuery,
  CreateNewsRequest,
  UpdateNewsRequest,
} from "./news.type";

// Query keys
export const newsKeys = {
  all: ["news"] as const,
  lists: () => [...newsKeys.all, "list"] as const,
  list: (query: GetNewsQuery) => [...newsKeys.lists(), query] as const,
  details: () => [...newsKeys.all, "detail"] as const,
  detail: (id: string) => [...newsKeys.details(), id] as const,
};

// Get news list query
export const useNewsList = (query: GetNewsQuery = {}) => {
  return useQuery({
    queryKey: newsKeys.list(query),
    queryFn: () => getNewsList(query),
  });
};

// Get news by ID query
export const useNews = (id: string) => {
  return useQuery({
    queryKey: newsKeys.detail(id),
    queryFn: () => getNewsById(id),
    enabled: !!id, // Only run if id is truthy
  });
};

// Create news mutation
export const useCreateNews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateNewsRequest) => createNews(data),
    onSuccess: () => {
      // Invalidate news list queries
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
    },
    onError: (error) => {
      console.error("Create news failed:", error);
    },
  });
};

// Update news mutation
export const useUpdateNews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateNewsRequest, "id">;
    }) => updateNews({ id, data }),
    onSuccess: (_, variables) => {
      // Invalidate specific news detail
      queryClient.invalidateQueries({
        queryKey: newsKeys.detail(variables.id),
      });
      // Invalidate news list queries
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
    },
    onError: (error) => {
      console.error("Update news failed:", error);
    },
  });
};

// Delete news mutation
export const useDeleteNews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteNews(id),
    onSuccess: () => {
      // Invalidate news list queries
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete news failed:", error);
    },
  });
};
