import api from "../auth/api";
import type {
  GetCardsResponse,
  CreateCardRequest,
  CreateCardResponse,
  UpdateCardRequest,
  UpdateCardResponse,
  DeleteCardResponse,
} from "./card.type";

export const getCards = async (): Promise<GetCardsResponse> => {
  const response = await api.get<GetCardsResponse>("/cards");
  return response.data;
};

export const createCard = async (
  data: CreateCardRequest
): Promise<CreateCardResponse> => {
  const response = await api.post<CreateCardResponse>("/cards", data);
  return response.data;
};

export const updateCard = async (
  id: string,
  data: UpdateCardRequest
): Promise<UpdateCardResponse> => {
  const response = await api.put<UpdateCardResponse>(`/cards/${id}`, data);
  return response.data;
};

export const deleteCard = async (id: string): Promise<DeleteCardResponse> => {
  const response = await api.delete<DeleteCardResponse>(`/cards/${id}`);
  return response.data;
};


