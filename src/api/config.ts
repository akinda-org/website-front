/**
 * Shared API configuration.
 * WebSocket uses the same base URL as REST API (https -> wss).
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "https://test-api.akinda.io/api/v1";

/** Deep link scheme for app callback (e.g. akinda). Used by WebView Google Sign-In redirect. */
export const APP_DEEP_LINK_SCHEME =
  import.meta.env.VITE_APP_DEEP_LINK_SCHEME ?? "akinda";

export const getWebSocketUrl = (path: string, token: string): string => {
  const wsBase = API_BASE_URL.replace(/^https:\/\//, "wss://");
  return `${wsBase}${path}?token=${encodeURIComponent(token)}`;
};
