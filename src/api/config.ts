/**
 * Shared API configuration.
 * WebSocket uses the same base URL as REST API (https -> wss).
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "https://test-api.akinda.io/api/v1";

export const getWebSocketUrl = (path: string, token: string): string => {
  const wsBase = API_BASE_URL.replace(/^https:\/\//, "wss://");
  return `${wsBase}${path}?token=${encodeURIComponent(token)}`;
};
