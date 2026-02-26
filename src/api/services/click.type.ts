export interface CreateCardTokenRequest {
  card_number: string;
  expire_date: string; // Format: "MMYY" (e.g., "2410" for October 2024)
  temporary: number; // 0 or 1
}

export interface CreateCardTokenResponse {
  data: {
    card_token: string;
    eps_id: string;
    error_code: number;
    error_note: string;
    phone_number: string;
    temporary: boolean;
    verification_id: string;
  };
  error: string;
  message: string;
  success: boolean;
}

export interface ConfirmCardTokenRequest {
  sms_code: string;
  verification_id: string;
}

export interface ConfirmCardTokenResponse {
  data: {
    card_number: string;
    eps_id: string;
    error_code: number;
    error_note: string;
  };
  error: string;
  message: string;
  success: boolean;
}

