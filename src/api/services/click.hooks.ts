import { useMutation } from "@tanstack/react-query";
import { message } from "antd";
import { createCardToken, confirmCardToken } from "./click.api";
import type {
  CreateCardTokenRequest,
  ConfirmCardTokenRequest,
} from "./click.type";

// Create card token mutation
export const useCreateCardToken = () => {
  return useMutation({
    mutationFn: (data: CreateCardTokenRequest) => createCardToken(data),
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message ||
          error?.response?.data?.data?.error_note ||
          error?.message ||
          "Failed to create card token"
      );
    },
  });
};

// Confirm card token mutation
export const useConfirmCardToken = () => {
  return useMutation({
    mutationFn: (data: ConfirmCardTokenRequest) => confirmCardToken(data),
    onSuccess: () => {
      message.success("Card verified successfully");
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message ||
          error?.response?.data?.data?.error_note ||
          error?.message ||
          "Failed to confirm card token"
      );
    },
  });
};

