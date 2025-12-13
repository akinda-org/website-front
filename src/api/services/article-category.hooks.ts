import { useQuery } from "@tanstack/react-query";
import { getArticleCategories } from "./article-category.api";

export const articleCategoryKeys = {
  all: ["article-categories"] as const,
  lists: () => [...articleCategoryKeys.all, "list"] as const,
};

export const useArticleCategories = () => {
  return useQuery({
    queryKey: articleCategoryKeys.lists(),
    queryFn: getArticleCategories,
  });
};

