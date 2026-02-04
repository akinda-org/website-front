export interface Card {
  id: string;
  card_name: string;
  card_number: string;
  expire_date: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  is_active: boolean;
  is_default: boolean;
}

export interface GetCardsResponse {
  data: {
    cards: Card[];
  };
  success: boolean;
  message: string;
  error: string;
}

export interface CreateCardRequest {
  card_name: string;
  card_number: string;
  card_token: string;
  expire_date: string;
  is_default?: boolean;
}

export interface CreateCardResponse {
  data: Card;
  success: boolean;
  message: string;
  error: string;
}

export interface UpdateCardRequest {
  card_name?: string;
  is_default?: boolean;
  is_active?: boolean;
}

export interface UpdateCardResponse {
  data: Card;
  success: boolean;
  message: string;
  error: string;
}

export interface DeleteCardResponse {
  success: boolean;
  message: string;
  error: string;
}


