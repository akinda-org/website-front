/**
 * Store for tab access token received from trackTabAccess API.
 * Used to pass X-Tab-Access-Token header in subsequent requests within tabs.
 * Token is only sent for "top" tabs: Summary, Valuation, Ratings, Swot, Ranking.
 */
let tabAccessToken: string | null = null;
let tabTokenEnabledForRequests = false;

export const setTabAccessToken = (token: string | null): void => {
  tabAccessToken = token;
  console.debug(
    "[TabAccess] Token",
    token ? `set: ${token.slice(0, 8)}...` : "cleared",
  );
};

export const getTabAccessToken = (): string | null => tabAccessToken;
export const setTabTokenEnabled = (enabled: boolean): void => {
  tabTokenEnabledForRequests = enabled;
};

export const getTabTokenEnabled = (): boolean => tabTokenEnabledForRequests;
