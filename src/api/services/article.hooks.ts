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
  detail: (slug: string) => [...articleKeys.details(), slug] as const,
};

// Get articles list query
export const useArticles = (
  query: GetArticlesQuery = {},
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: articleKeys.list(query),
    queryFn: () => getArticles(query),
    enabled: options?.enabled ?? true,
  });
};

// Get article by slug query
export const useArticle = (slug: string) => {
  return useQuery({
    queryKey: articleKeys.detail(slug),
    queryFn: () => getArticleById(slug),
    enabled: !!slug,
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
    onSuccess: () => {
      // Detail queries are keyed by slug, while update uses id.
      // Invalidate all detail entries to keep cache consistent.
      queryClient.invalidateQueries({ queryKey: articleKeys.details() });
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
