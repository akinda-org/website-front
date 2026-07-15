import api from "../auth/api";
import type {
  GetPromocodesQuery,
  GetPromocodesResponse,
  GetPromocodeResponse,
  CreatePromocodeRequest,
  CreatePromocodeResponse,
  UpdatePromocodeRequest,
  UpdatePromocodeResponse,
  GetPromocodesUsagesResponse,
  GetPromocodesUsagesQuery,
  ValidatePromocodeRequest,
  ValidatePromocodeResponse,
} from "./promocode.type";

export const getPromocodes = async (
  query: GetPromocodesQuery = {}
): Promise<GetPromocodesResponse> => {
  const response = await api.get<GetPromocodesResponse>("/promocodes", {
    params: query,
  });
  return response.data;
};

export const getPromocodeById = async (
  id: string
): Promise<GetPromocodeResponse> => {
  const response = await api.get<GetPromocodeResponse>(`/promocodes/${id}`);
  return response.data;
};

export const createPromocode = async (
  data: CreatePromocodeRequest
): Promise<CreatePromocodeResponse> => {
  const response = await api.post<CreatePromocodeResponse>("/promocodes", data);
  return response.data;
};

export const updatePromocode = async ({
  id,
  data,
}: {
  id: string;
  data: UpdatePromocodeRequest;
}): Promise<UpdatePromocodeResponse> => {
  const response = await api.put<UpdatePromocodeResponse>(
    `/promocodes/${id}`,
    data
  );
  return response.data;
};

export const deletePromocode = async (id: string): Promise<void> => {
  await api.delete(`/promocodes/${id}`);
};

export const validatePromocode = async (
  data: ValidatePromocodeRequest
): Promise<ValidatePromocodeResponse> => {
  const response = await api.post<ValidatePromocodeResponse>(
    "/promocodes/validate",
    data
  );
  return response.data;
};

export const getPromocodeUsages = async (
  id: string,
  query: GetPromocodesUsagesQuery = {}
): Promise<GetPromocodesUsagesResponse> => {
  const response = await api.get<GetPromocodesUsagesResponse>(
    `/promocodes/${id}/usages`,
    { params: query }
  );
  return response.data;
};
