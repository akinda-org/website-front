import api from "../auth/api";
import type {
  GetNewsQuery,
  GetNewsListResponse,
  CreateNewsRequest,
  CreateNewsResponse,
  UpdateNewsRequest,
  UpdateNewsResponse,
  GetNewsResponse,
} from "./news.type";

// Get news list with pagination and filters
export const getNewsList = async (
  query: GetNewsQuery = {}
): Promise<GetNewsListResponse> => {
  const response = await api.get<GetNewsListResponse>("/news", {
    params: query,
  });
  return response.data;
};

// Get news by ID
export const getNewsById = async (id: string): Promise<GetNewsResponse> => {
  const response = await api.get<GetNewsResponse>(`/news/${id}`);
  return response.data;
};

// Create new news
export const createNews = async (
  data: CreateNewsRequest
): Promise<CreateNewsResponse> => {
  const response = await api.post<CreateNewsResponse>("/news", data);
  return response.data;
};

// Update news by ID
export const updateNews = async ({
  id,
  data,
}: {
  id: string;
  data: Omit<UpdateNewsRequest, "id">;
}): Promise<UpdateNewsResponse> => {
  const response = await api.put<UpdateNewsResponse>(`/news/${id}`, data);
  return response.data;
};

// Delete news by ID
export const deleteNews = async (id: string): Promise<void> => {
  await api.delete(`/news/${id}`);
};
