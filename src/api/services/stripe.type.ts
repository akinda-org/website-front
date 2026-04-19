/**
 * Optional body for `/cards/stripe/setup-intent`.
 * If you send `payment_method_types`, the Stripe SetupIntent is created for explicit
 * types; your confirm path must not mix in `automatic_payment_methods` /
 * `allowed_payment_method_types` on confirm (Stripe rejects that combination).
 */
export interface CreateSetupIntentRequest {
  payment_method_types?: string[];
}

export interface CreateSetupIntentResponse {
  data: {
    client_secret: string;
  };
  success: boolean;
  message: string;
  error: string;
}

export interface ConfirmSetupIntentRequest {
  setup_intent_id: string;
  is_default: boolean;
}

export interface ConfirmSetupIntentResponse {
  data: Record<string, unknown>;
  success: boolean;
  message: string;
  error: string;
}
