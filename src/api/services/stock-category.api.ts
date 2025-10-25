import api from "../auth/api";
import type { GetStockCategoriesResponse } from "./stock-category.type";

export const getStockCategories =
  async (): Promise<GetStockCategoriesResponse> => {
    const response = await api.get<GetStockCategoriesResponse>(
      "/stock-categories"
    );
    return response.data;
  };
