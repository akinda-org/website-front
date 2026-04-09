import axios from "axios";

/**
 * Checks if the error is an HTTP 402 (Payment Required) response.
 * Used for subscription limit handling - show upgrade prompt.
 */
export const is402Error = (error: unknown): boolean => {
  return axios.isAxiosError(error) && error.response?.status === 402;
};
