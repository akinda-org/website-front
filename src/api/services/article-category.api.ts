import api from "../auth/api";
import type {
  CreateArticleCategoryRequest,
  CreateArticleCategoryResponse,
  DeleteArticleCategoryResponse,
  GetArticleCategoriesResponse,
  GetArticleCategoryResponse,
  UpdateArticleCategoryRequest,
  UpdateArticleCategoryResponse,
} from "./article-category.type";

export const getArticleCategories =
  async (): Promise<GetArticleCategoriesResponse> => {
    const response = await api.get<GetArticleCategoriesResponse>(
      "/article-categories"
    );
    return response.data;
  };

export const getArticleCategory = async (
  id: string
): Promise<GetArticleCategoryResponse> => {
  const response = await api.get<GetArticleCategoryResponse>(
    `/article-categories/${id}`
  );
  return response.data;
};

export const createArticleCategory = async (
  data: CreateArticleCategoryRequest
): Promise<CreateArticleCategoryResponse> => {
  const response = await api.post<CreateArticleCategoryResponse>(
    "/article-categories",
    data
  );
  return response.data;
};

export const updateArticleCategory = async (
  data: UpdateArticleCategoryRequest
): Promise<UpdateArticleCategoryResponse> => {
  const response = await api.put<UpdateArticleCategoryResponse>(
    `/article-categories/${data.id}`,
    { id: data.id, name: data.name }
  );
  return response.data;
};

export const deleteArticleCategory = async (
  id: string
): Promise<DeleteArticleCategoryResponse> => {
  const response = await api.delete<DeleteArticleCategoryResponse>(
    `/article-categories/${id}`
  );
  return response.data;
};
