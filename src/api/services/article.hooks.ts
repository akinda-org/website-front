import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
} from "./article.api";
import type {
  GetArticlesQuery,
  CreateArticleRequest,
  UpdateArticleRequest,
} from "./article.type";

// Query keys
export const articleKeys = {
  all: ["articles"] as const,
  lists: () => [...articleKeys.all, "list"] as const,
  list: (query: GetArticlesQuery) => [...articleKeys.lists(), query] as const,
  details: () => [...articleKeys.all, "detail"] as const,
  detail: (id: string) => [...articleKeys.details(), id] as const,
};

// Get articles list query
export const useArticles = (query: GetArticlesQuery = {}) => {
  return useQuery({
    queryKey: articleKeys.list(query),
    queryFn: () => getArticles(query),
  });
};

// Get article by ID query
export const useArticle = (id: string) => {
  return useQuery({
    queryKey: articleKeys.detail(id),
    queryFn: () => getArticleById(id),
    enabled: !!id, // Only run if id is truthy
  });
};

// Create article mutation
export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateArticleRequest) => createArticle(data),
    onSuccess: () => {
      // Invalidate articles list queries
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
    onError: (error) => {
      console.error("Create article failed:", error);
    },
  });
};

// Update article mutation
export const useUpdateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateArticleRequest, "id">;
    }) => updateArticle({ id, data }),
    onSuccess: (_, variables) => {
      // Invalidate specific article detail
      queryClient.invalidateQueries({
        queryKey: articleKeys.detail(variables.id),
      });
      // Invalidate articles list queries
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
    onError: (error) => {
      console.error("Update article failed:", error);
    },
  });
};

// Delete article mutation
export const useDeleteArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteArticle(id),
    onSuccess: () => {
      // Invalidate articles list queries
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete article failed:", error);
    },
  });
};
