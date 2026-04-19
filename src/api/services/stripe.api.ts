import api from "../auth/api";
import type {
  CreateSetupIntentRequest,
  CreateSetupIntentResponse,
  ConfirmSetupIntentRequest,
  ConfirmSetupIntentResponse,
} from "./stripe.type";

/**
 * Creates a SetupIntent for Payment Element.
 *
 * Do not default to `{ payment_method_types: ["card"] }` here: that ties collection
 * to explicit types in Elements. If your server then confirms with
 * `automatic_payment_methods` or `allowed_payment_method_types`, Stripe returns:
 * "cannot be confirmed through the API configured with automatic payment methods…".
 * Pass a body only when it matches how `/confirm-setup-intent` confirms on Stripe.
 */
export const createSetupIntent = async (
  body?: CreateSetupIntentRequest
): Promise<CreateSetupIntentResponse> => {
  const response = await api.post<CreateSetupIntentResponse>(
    "/cards/stripe/setup-intent",
    body ?? {}
  );
  return response.data;
};

export const confirmSetupIntent = async (
  data: ConfirmSetupIntentRequest
): Promise<ConfirmSetupIntentResponse> => {
  const response = await api.post<ConfirmSetupIntentResponse>(
    "/cards/stripe/confirm-setup-intent",
    data
  );
  return response.data;
};
