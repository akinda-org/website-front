import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { createSetupIntent, confirmSetupIntent } from "./stripe.api";
import { cardKeys } from "./card.hooks";
import type {
  ConfirmSetupIntentRequest,
  CreateSetupIntentResponse,
} from "./stripe.type";

export const useCreateSetupIntent = () => {
  return useMutation<CreateSetupIntentResponse, Error, void>({
    mutationFn: () => createSetupIntent(),
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      message.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to initialize card setup"
      );
    },
  });
};

export const useConfirmSetupIntent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ConfirmSetupIntentRequest) => confirmSetupIntent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      message.success("Card added successfully");
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      message.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save card"
      );
    },
  });
};
