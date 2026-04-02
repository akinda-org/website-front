import api from "../auth/api";
import type {
  GetArticlesQuery,
  GetArticlesResponse,
  CreateArticleRequest,
  CreateArticleResponse,
  UpdateArticleRequest,
  UpdateArticleResponse,
  GetArticleResponse,
} from "./article.type";

// Get articles list with pagination and filters
export const getArticles = async (
  query: GetArticlesQuery = {}
): Promise<GetArticlesResponse> => {
  const response = await api.get<GetArticlesResponse>("/articles", {
    params: query,
  });
  return response.data;
};

// Get article by slug
export const getArticleById = async (
  slug: string
): Promise<GetArticleResponse> => {
  const response = await api.get<GetArticleResponse>(`/articles/slug/${slug}`);
  return response.data;
};

// Create new article
export const createArticle = async (
  data: CreateArticleRequest
): Promise<CreateArticleResponse> => {
  const response = await api.post<CreateArticleResponse>("/articles", data);
  return response.data;
};

// Update article by ID
export const updateArticle = async ({
  id,
  data,
}: {
  id: string;
  data: Omit<UpdateArticleRequest, "id">;
}): Promise<UpdateArticleResponse> => {
  const response = await api.put<UpdateArticleResponse>(
    `/articles/${id}`,
    data
  );
  return response.data;
};

// Delete article by ID
export const deleteArticle = async (id: string): Promise<void> => {
  await api.delete(`/articles/${id}`);
};
