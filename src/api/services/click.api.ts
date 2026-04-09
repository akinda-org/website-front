import api from "../auth/api";
import type {
  CreateCardTokenRequest,
  CreateCardTokenResponse,
  ConfirmCardTokenRequest,
  ConfirmCardTokenResponse,
} from "./click.type";

export const createCardToken = async (
  data: CreateCardTokenRequest
): Promise<CreateCardTokenResponse> => {
  const response = await api.post<CreateCardTokenResponse>(
    "/click/card-token/create",
    data
  );
  return response.data;
};

export const confirmCardToken = async (
  data: ConfirmCardTokenRequest
): Promise<ConfirmCardTokenResponse> => {
  const response = await api.post<ConfirmCardTokenResponse>(
    "/click/card-token/confirm",
    data
  );
  return response.data;
};

