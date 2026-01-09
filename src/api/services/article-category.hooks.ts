import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createArticleCategory,
  deleteArticleCategory,
  getArticleCategories,
  getArticleCategory,
  updateArticleCategory,
} from "./article-category.api";
import type {
  CreateArticleCategoryRequest,
  UpdateArticleCategoryRequest,
} from "./article-category.type";

export const articleCategoryKeys = {
  all: ["article-categories"] as const,
  lists: () => [...articleCategoryKeys.all, "list"] as const,
  detail: (id: string) => [...articleCategoryKeys.all, "detail", id] as const,
};

export const useArticleCategories = () => {
  return useQuery({
    queryKey: articleCategoryKeys.lists(),
    queryFn: getArticleCategories,
  });
};

export const useArticleCategory = (id: string) => {
  return useQuery({
    queryKey: articleCategoryKeys.detail(id),
    queryFn: () => getArticleCategory(id),
    enabled: Boolean(id),
  });
};

export const useCreateArticleCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateArticleCategoryRequest) =>
      createArticleCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleCategoryKeys.lists() });
    },
    onError: (error) => {
      console.error("Create article category failed:", error);
    },
  });
};

export const useUpdateArticleCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateArticleCategoryRequest) =>
      updateArticleCategory(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: articleCategoryKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: articleCategoryKeys.detail(variables.id),
      });
    },
    onError: (error) => {
      console.error("Update article category failed:", error);
    },
  });
};

export const useDeleteArticleCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteArticleCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleCategoryKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete article category failed:", error);
    },
  });
};

