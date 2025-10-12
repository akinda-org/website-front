import api from "../auth/api";
import type {
  GetWebinarsQuery,
  GetWebinarsResponse,
  CreateWebinarRequest,
  CreateWebinarResponse,
  UpdateWebinarRequest,
  UpdateWebinarResponse,
  GetWebinarResponse,
} from "./webinar.type";

// Get webinars list with pagination and filters
export const getWebinars = async (
  query: GetWebinarsQuery = {}
): Promise<GetWebinarsResponse> => {
  const response = await api.get<GetWebinarsResponse>("/webinars", {
    params: query,
  });
  return response.data;
};

// Get webinar by ID
export const getWebinarById = async (
  id: string
): Promise<GetWebinarResponse> => {
  const response = await api.get<GetWebinarResponse>(`/webinars/${id}`);
  return response.data;
};

// Create new webinar
export const createWebinar = async (
  data: CreateWebinarRequest
): Promise<CreateWebinarResponse> => {
  const response = await api.post<CreateWebinarResponse>("/webinars", data);
  return response.data;
};

// Update webinar by ID
export const updateWebinar = async ({
  id,
  data,
}: {
  id: string;
  data: Omit<UpdateWebinarRequest, "id">;
}): Promise<UpdateWebinarResponse> => {
  const response = await api.put<UpdateWebinarResponse>(
    `/webinars/${id}`,
    data
  );
  return response.data;
};

// Delete webinar by ID
export const deleteWebinar = async (id: string): Promise<void> => {
  await api.delete(`/webinars/${id}`);
};
