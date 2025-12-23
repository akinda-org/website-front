import api from "../auth/api";
import type { GetArticleCategoriesResponse } from "./article-category.type";

export const getArticleCategories =
  async (): Promise<GetArticleCategoriesResponse> => {
    const response = await api.get<GetArticleCategoriesResponse>(
      "/article-categories"
    );
    return response.data;
  };

