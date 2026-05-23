import axios from "axios";

type ApiErrorBody = {
  message?: string;
  error?: string;
  data?: { message?: string };
};

/** Extracts the API `message` field from auth/error responses. */
export const getApiErrorMessage = (
  error: unknown,
  fallback = "",
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    return (
      data?.message ||
      data?.data?.message ||
      data?.error ||
      error.message ||
      fallback
    );
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

/**
 * Checks if the error is an HTTP 402 (Payment Required) response.
 * Used for subscription limit handling - show upgrade prompt.
 */
export const is402Error = (error: unknown): boolean => {
  return axios.isAxiosError(error) && error.response?.status === 402;
};
