import { getAccessToken } from "../auth/authService";

/**
 * Token for /stock-analyses/screener when the endpoint is not public yet.
 * Prefer logged-in user token; fall back to VITE_STOCK_SCREENER_API_TOKEN in .env (local only).
 */
export const getStockScreenerAuthToken = (): string | undefined => {
  const sessionToken = getAccessToken();
  if (sessionToken) return sessionToken;

  const envToken = import.meta.env.VITE_STOCK_SCREENER_API_TOKEN;
  if (typeof envToken === "string" && envToken.trim()) {
    return envToken.trim();
  }

  return undefined;
};
