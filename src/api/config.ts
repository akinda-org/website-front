/**
 * Shared API configuration.
 * WebSocket uses the same base URL as REST API (https -> wss).
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "https://api.akinda.io/api/v1";

/** Apple Sign In redirect URI. Override via VITE_APPLE_REDIRECT_URI env var. */
export const APPLE_REDIRECT_URI =
  import.meta.env.VITE_APPLE_REDIRECT_URI ||
  (typeof window !== "undefined"
    ? /localhost|127\.0\.0\.1/.test(window.location.hostname)
      ? "https://akinda.io/auth/apple/callback"
      : `${window.location.origin}/auth/apple/callback`
    : "");

/** Apple Sign In redirect URI. Override via VITE_APPLE_REDIRECT_URI env var. */
export const APPLE_REDIRECT_URI =
  import.meta.env.VITE_APPLE_REDIRECT_URI ||
  (typeof window !== "undefined"
    ? /localhost|127\.0\.0\.1/.test(window.location.hostname)
      ? "https://akinda.io/auth/apple/callback"
      : `${window.location.origin}/auth/apple/callback`
    : "");

/** Deep link scheme for app callback (e.g. akinda). Used by WebView Google Sign-In redirect. */
export const APP_DEEP_LINK_SCHEME =
  import.meta.env.VITE_APP_DEEP_LINK_SCHEME ?? "akinda";

export const getWebSocketUrl = (path: string, token: string): string => {
  const wsBase = API_BASE_URL.replace(/^https:\/\//, "wss://");
  return `${wsBase}${path}?token=${encodeURIComponent(token)}`;
};
